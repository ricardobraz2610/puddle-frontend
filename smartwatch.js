const toggleBtn = document.getElementById("toggle-sprinkler");
const statusText = document.getElementById("sprinkler-status");

let isActive = false;

toggleBtn.addEventListener("click", () => {
  isActive = !isActive;
  statusText.textContent = `Sprinklers: ${isActive ? "ON" : "OFF"}`;
  statusText.className = `status ${isActive ? "on" : "off"}`;
  toggleBtn.textContent = isActive ? "Deactivate" : "Activate";
});
