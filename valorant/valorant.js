(() => {
  const riotId = "кастйан аператор#1734";
  const copyButtons = [
    document.getElementById("copy-button"),
    document.getElementById("copy-riot")
  ].filter(Boolean);
  const feedback = document.getElementById("copy-feedback");
  const buttonText = document.querySelector(".copy-button-text");

  async function copyRiotId() {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(riotId);
      } else {
        const temporary = document.createElement("textarea");
        temporary.value = riotId;
        temporary.setAttribute("readonly", "");
        temporary.style.position = "fixed";
        temporary.style.opacity = "0";
        document.body.appendChild(temporary);
        temporary.select();
        const copied = document.execCommand("copy");
        temporary.remove();
        if (!copied) throw new Error("Copy command failed");
      }
      if (feedback) {
        feedback.textContent = "RIOT ID COPIED TO CLIPBOARD";
        feedback.classList.add("success");
      }
      if (buttonText) buttonText.textContent = "COPIED";
      copyButtons.forEach((button) => button.classList.add("copied"));
    } catch (error) {
      if (feedback) {
        feedback.textContent = "SELECT AND COPY THE RIOT ID ABOVE";
        feedback.classList.remove("success");
      }
    }
  }

  copyButtons.forEach((button) => button.addEventListener("click", copyRiotId));

})();
