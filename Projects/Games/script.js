let score = 0;
function increment() {
  score++;
  document.getElementById("score").textContent = score;
}
document.getElementById("click-me").addEventListener("click", increment);
