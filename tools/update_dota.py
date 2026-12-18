"""Refresh a public, minimal OpenDota snapshot. Requires Python 3.9+ and curl."""
import argparse
import json
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "dota-2" / "stats.json"
BASE = "https://api.opendota.com/api"


def account():
    settings = (ROOT / "profiles.js").read_text(encoding="utf-8")
    config = json.loads(settings.split("=", 1)[1].strip().removesuffix(";"))
    ident = config["dota"]
    if not re.fullmatch(r"[1-9][0-9]{0,9}", ident) or int(ident) >= 2**32:
        raise ValueError("Invalid Dota account ID")
    return ident


def get(path):
    # curl retries transient failures and respects Retry-After within the time budget.
    result = subprocess.run(
        ["curl", "--silent", "--show-error", "--fail", "--max-time", "20",
         "--retry", "1", "--retry-max-time", "30", BASE + path],
        check=True, stdout=subprocess.PIPE, timeout=55)
    return json.loads(result.stdout)


def fetch(ident):
    player = "/players/" + ident
    profile = get(player)
    if str(profile["profile"]["account_id"]) != ident:
        raise ValueError("Mismatched OpenDota player")
    wl = get(player + "/wl?significant=1")
    totals = get(player + "/totals?significant=1")
    heroes = get(player + "/heroes?significant=1")
    recent = get(player + "/matches?limit=5&significant=1")
    names = {int(h["id"]): h["localized_name"] for h in get("/heroes")}
    kda = {t["field"]: t["sum"] for t in totals
           if t["field"] in ("kills", "deaths", "assists") and t["n"] == wl["win"] + wl["lose"]}
    if len(kda) != 3:
        raise ValueError("Incomplete or inconsistent KDA sample")
    top = sorted((h for h in heroes if h["games"] > 0), key=lambda h: -h["games"])[:3]
    matches = []
    for m in recent:
        if type(m["radiant_win"]) is not bool or not (0 <= m["player_slot"] <= 255):
            raise ValueError("Unknown winner")
        matches.append({
            "id": m["match_id"], "start": m["start_time"],
            "hero": names[int(m["hero_id"])],
            "won": (m["player_slot"] < 128) == m["radiant_win"],
            "score": [m["kills"], m["deaths"], m["assists"]]
        })
    return {
        "accountId": ident, "updatedAt": int(time.time()),
        "rank": profile.get("rank_tier") or None,
        "wins": wl["win"], "losses": wl["lose"], **kda,
        "heroes": [{"hero": names[int(h["hero_id"])], "games": h["games"], "wins": h["win"]} for h in top],
        "matches": matches
    }


def validate(data, ident):
    def require(ok):
        if not ok:
            raise ValueError("Unexpected snapshot format, sample or ID")

    def count(n):
        return type(n) is int and 0 <= n < 2**53

    def name(n):
        return isinstance(n, str) and 0 < len(n) <= 64 and n.isprintable()

    require(set(data) == {"accountId", "updatedAt", "rank", "wins", "losses", "kills",
                          "deaths", "assists", "heroes", "matches"})
    require(data["accountId"] == ident)
    require(all(count(data[key]) for key in ("wins", "losses", "kills", "deaths", "assists", "updatedAt")))
    require(1300000000 < data["updatedAt"] < time.time() + 300)
    n = data["wins"] + data["losses"]
    require(n > 0)
    rank = data["rank"]
    require(rank is None or (count(rank) and (rank == 80 or (11 <= rank <= 75 and 1 <= rank % 10 <= 5))))
    require(isinstance(data["heroes"], list) and 0 < len(data["heroes"]) <= 3)
    for h in data["heroes"]:
        require(set(h) == {"hero", "games", "wins"} and name(h["hero"]))
        require(count(h["games"]) and count(h["wins"]) and 0 < h["games"] <= n and h["wins"] <= h["games"])
    require(isinstance(data["matches"], list) and len(data["matches"]) == min(n, 5))
    for m in data["matches"]:
        require(set(m) == {"id", "hero", "start", "won", "score"} and name(m["hero"]))
        require(count(m["id"]) and m["id"] > 0 and type(m["won"]) is bool)
        require(count(m["start"]) and 0 < m["start"] <= data["updatedAt"])
        require(isinstance(m["score"], list) and len(m["score"]) == 3 and all(map(count, m["score"])))


def refresh(cache=None):
    ident = account()
    if cache:
        data = json.loads(cache.read_bytes())
        validate(data, ident)
        if OUT.exists():
            current = json.loads(OUT.read_bytes())
            if current.get("accountId") == ident and current.get("updatedAt", 0) >= data["updatedAt"]:
                print("Keeping newer bundled snapshot")
                return
    else:
        data = fetch(ident)
        validate(data, ident)
    tmp = OUT.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(OUT)
    print("Validated OpenDota snapshot for", ident, "with", data["wins"] + data["losses"], "matches")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path, help="Import a validated newer snapshot offline")
    try:
        refresh(parser.parse_args().cache)
    except (ValueError, KeyError, TypeError, IndexError, OSError, subprocess.SubprocessError) as error:
        print("Existing snapshot unchanged:", error, file=sys.stderr)
        sys.exit(1)
