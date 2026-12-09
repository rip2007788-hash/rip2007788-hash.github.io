// Small, restrained cyan pixel sparks in the background.
const root = document.getElementById('game-particles');
for (let i = 0; i < 24; i++) {
  const spark = document.createElement('span');
  spark.style.cssText = `
    position:absolute; left:${Math.random()*100}%; top:${Math.random()*100}%;
    width:${2 + Math.random()*3}px; height:${2 + Math.random()*3}px;
    background:#28dce7; opacity:${.12 + Math.random()*.32};
    box-shadow:0 0 8px rgba(40,220,231,.5);
    animation: sparkPulse ${2.5 + Math.random()*4}s ease-in-out ${-Math.random()*5}s infinite alternate;
  `;
  root.appendChild(spark);
}
const style = document.createElement('style');
style.textContent = '@keyframes sparkPulse { from { opacity:.08; transform:scale(.7) } to { opacity:.48; transform:scale(1.4) } }';
document.head.appendChild(style);
