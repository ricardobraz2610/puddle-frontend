const chatInputWrapper = document.getElementById("chat-input-wrapper");

function showSection(id) {
  document.querySelectorAll("main section").forEach((section) => {
    section.classList.remove("active");
  });
  document.getElementById(id).classList.add("active");

  const navButtons = {
    graphs: "nav-graphs",
    zones: "nav-zones", 
    home: "nav-home",
    sprinkler: "nav-sprinkler",
    help: "nav-help"
  };

  Object.values(navButtons).forEach((btnId) => {
    document.getElementById(btnId).classList.remove("selected");
  });

  if (navButtons[id]) {
    document.getElementById(navButtons[id]).classList.add("selected");
  }

  // Show add button only on sprinkler screen
  const addButton = document.getElementById("add-sprinkler-button");
  if (addButton) {
    addButton.style.display = id === "sprinkler" ? "block" : "none";
  }

  // Show chat input only on help screen
  if (chatInputWrapper) {
    chatInputWrapper.style.display = id === "help" ? "block" : "none";
  }

  const addZoneBtn = document.getElementById("add-zone-fab");
  if (addZoneBtn) {
    addZoneBtn.style.display = id === "zones" ? "block" : "none";
  }


  // Auto-load welcome message if first visit
  if (id === "help") {
    const chatWindow = document.getElementById("chat-window");
    if (chatWindow && chatWindow.children.length === 0) {
      const bubble = document.createElement("div");
      bubble.className = "chat-bubble bot";
      bubble.textContent = "Welcome to Puddle Assistance, what can I help you with today?";
      chatWindow.appendChild(bubble);
    }
  }

  if (id === "graphs") {
    const saved = JSON.parse(localStorage.getItem("puddleGraphFilters") || "{}");
    applyGraphFilters(saved);
  }

  if (id === "zones") {
    renderZoneList();
  }
  
  if (id === "home") {
    updateWeatherBubble();
    updateStatusBubble();
  }

  if (id === "add-sprinkler") {
    populateZoneDropdown("sprinkler-zone");
  }

  if (id === "graph-filters") {
    populateZoneDropdown("zone-filter", "All Zones");

    const saved = JSON.parse(localStorage.getItem("puddleGraphFilters") || "{}");
  
    if (saved.timeRange) document.getElementById("time-range").value = saved.timeRange;
    if (saved.graphType) document.getElementById("graph-type").value = saved.graphType;
    if (saved.graphStyle) document.getElementById("graph-style").value = saved.graphStyle;
    if (saved.zone) document.getElementById("zone-filter").value = saved.zone;  
  }
  
  
}

  
  // Economy bubble toggle
  const economyBubble = document.getElementById("economy-bubble");
  if (economyBubble) {
    economyBubble.addEventListener("click", () => {
      economyBubble.classList.toggle("active");
    });
  }

  const submitButton = document.getElementById("submit-sprinkler");

  if (submitButton) {
    submitButton.addEventListener("click", () => {
      const name = document.getElementById("sprinkler-name").value;
      const zone = document.getElementById("sprinkler-zone").value;
      const status = document.getElementById("sprinkler-status").value;
  
      if (!name || !zone) {
        alert("Please enter a name and select a zone.");
        return;
      }
  
      alert(`Sprinkler "${name}" added in ${zone} as ${status === "on" ? "Active" : "Inactive"}.`);
  
      // Optionally, go back to sprinkler list
      showSection("sprinkler");
    });
  }

  function editSprinkler(name) {
    document.getElementById("settings-title").textContent = `Edit ${name}`;
    showSection("sprinkler-settings");
  
    // Optionally preload settings for that sprinkler here
  }
  
  // Save settings button (placeholder)
  const saveSettingsBtn = document.getElementById("save-settings");

  if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener("click", () => {
      const id = document.getElementById("sprinkler-settings").dataset.editingId;
      const sprinklers = JSON.parse(localStorage.getItem("puddleSprinklers") || "[]");
      const sprinkler = sprinklers.find(s => s.id === id);
      if (!sprinkler) {
        console.warn("Sprinkler not found:", id);
        return;
      }
  
      // Save settings
      sprinkler.settings.start = document.getElementById("start-time").value;
      sprinkler.settings.end = document.getElementById("end-time").value;
      sprinkler.settings.days = Array.from(document.querySelectorAll(".days-selector input:checked"))
        .map(cb => cb.value);
  

      sprinkler.zone = document.getElementById("edit-sprinkler-zone").value;


      // Save to localStorage
      localStorage.setItem("puddleSprinklers", JSON.stringify(sprinklers));
  
      // ✅ Re-render sprinkler list so changes appear immediately
      renderSprinklerList();
  
      // ✅ Navigate back after save
      showSection("sprinkler");
      showTemporaryMessage("Settings saved ✅");
    });
  }
  


  
  // Dummy data for graphs
document.addEventListener("DOMContentLoaded", () => {
  const humidityCtx = document.getElementById("humidityChart").getContext("2d");
  const waterCtx = document.getElementById("waterChart").getContext("2d");

  renderSprinklerList();
  updateWeatherBubble();
  updateStatusBubble();


  new Chart(humidityCtx, {
    type: "line",
    data: {
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      datasets: [{
        label: "Humidity (%)",
        data: [30, 35, 33, 40, 42, 38, 36],
        borderColor: "#4CAF50",
        backgroundColor: "rgba(76, 175, 80, 0.2)",
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });

  new Chart(waterCtx, {
    type: "bar",
    data: {
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      datasets: [{
        label: "Liters Used",
        data: [12, 9, 14, 10, 15, 11, 13],
        backgroundColor: "#4CAF50"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
});

const chatInput = document.getElementById("chat-input");

if (chatInput) {
  chatInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter" && chatInput.value.trim()) {
      const message = chatInput.value.trim();
      const chatWindow = document.getElementById("chat-window");

      // User message bubble
      const userBubble = document.createElement("div");
      userBubble.className = "chat-bubble user";
      userBubble.textContent = message;
      chatWindow.appendChild(userBubble);

      chatWindow.scrollTop = chatWindow.scrollHeight;
      chatInput.value = "";

      // Optional: Fake reply
      setTimeout(() => {
        const botBubble = document.createElement("div");
        botBubble.className = "chat-bubble bot";
        botBubble.textContent = "Let me check that for you...";
        chatWindow.appendChild(botBubble);
        chatWindow.scrollTop = chatWindow.scrollHeight;
      }, 1000);
    }
  });
}


const saveBubble = document.getElementById("save-settings");

if (saveBubble) {
  saveBubble.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();

    // ✅ Manually remove focus from inputs so browser doesn't validate them
    document.activeElement?.blur();

    // ✅ Force disable any native validation
    const timeInputs = document.querySelectorAll("#sprinkler-settings input[type='time']");
    timeInputs.forEach(input => input.setCustomValidity("")); // Clear any forced state

    const start = document.getElementById("start-time").value;
    const end = document.getElementById("end-time").value;

    const selectedDays = Array.from(document.querySelectorAll(".days-selector input:checked"))
      .map((el) => el.value);

    showTemporaryMessage("Sprinkler settings saved ✅");
    showSection("sprinkler");
  });
}

const submitBtn = document.getElementById("submit-sprinkler");

if (submitBtn) {
  submitBtn.addEventListener("click", () => {
    const name = document.getElementById("sprinkler-name").value.trim();
    const zone = document.getElementById("sprinkler-zone").value;

    if (!name || !zone) {
      showTemporaryMessage("Please fill out name and zone.");
      return;
    }

    const id = `sprinkler-${Date.now()}`;
    const sprinkler = {
      id,
      name,
      zone,
      settings: {
        start: "",
        end: "",
        days: []
      }
    };

    const sprinklers = JSON.parse(localStorage.getItem("puddleSprinklers") || "[]");
    sprinklers.push(sprinkler);
    localStorage.setItem("puddleSprinklers", JSON.stringify(sprinklers));

    renderSprinklerList(); // creates button for each sprinkler

    document.getElementById("sprinkler-name").value = "";
    document.getElementById("sprinkler-zone").value = "";

    showSection("sprinkler");
    showTemporaryMessage("Sprinkler added ✅");
  });
}


function openSprinklerSettings(id) {
  const sprinklers = JSON.parse(localStorage.getItem("puddleSprinklers") || "[]");
  const sprinkler = sprinklers.find(s => s.id === id);
  if (!sprinkler) return;

  document.getElementById("settings-title").textContent = `Edit ${sprinkler.name}`;
  document.getElementById("start-time").value = sprinkler.settings.start || "";
  document.getElementById("end-time").value = sprinkler.settings.end || "";

  populateZoneDropdown("edit-sprinkler-zone");
  document.getElementById("edit-sprinkler-zone").value = sprinkler.zone || "";


  document.querySelectorAll(".days-selector input").forEach((checkbox) => {
    checkbox.checked = sprinkler.settings.days.includes(checkbox.value);
  });

  // Store the ID temporarily for saving
  document.getElementById("sprinkler-settings").dataset.editingId = id;
  showSection("sprinkler-settings");
}


const applyFiltersBtn = document.getElementById("apply-graph-filters");

if (applyFiltersBtn) {
  applyFiltersBtn.addEventListener("click", () => {
    const filters = {
      timeRange: document.getElementById("time-range").value,
      graphType: document.getElementById("graph-type").value,
      graphStyle: document.getElementById("graph-style").value,
      zone: document.getElementById("zone-filter").value
    };

    localStorage.setItem("puddleGraphFilters", JSON.stringify(filters));
    showSection("graphs");

    setTimeout(() => {
      applyGraphFilters(filters);
      showTemporaryMessage("Graph filters applied ✅");
    }, 50);
  });
}





function applyGraphFilters(filters) {
  const humidityCtx = document.getElementById("humidityChart").getContext("2d");
  const waterCtx = document.getElementById("waterChart").getContext("2d");

  const range = parseInt(filters.timeRange);
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].slice(0, range);
  const humidityData = Array.from({ length: range }, () => Math.floor(Math.random() * 30 + 30));
  const waterData = Array.from({ length: range }, () => Math.floor(Math.random() * 10 + 10));
  const fill = filters.graphStyle === "filled";

  // Destroy previous charts if they exist
  if (window.humidityChart) window.humidityChart.destroy();
  if (window.waterChart) window.waterChart.destroy();

  window.humidityChart = new Chart(humidityCtx, {
    type: filters.graphType,
    data: {
      labels,
      datasets: [{
        label: "Humidity (%)",
        data: humidityData,
        borderColor: "#4CAF50",
        backgroundColor: fill ? "rgba(76, 175, 80, 0.2)" : "transparent",
        fill,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });

  window.waterChart = new Chart(waterCtx, {
    type: filters.graphType,
    data: {
      labels,
      datasets: [{
        label: "Liters Used",
        data: waterData,
        backgroundColor: "#4CAF50"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
}




function buildCharts({ type = "line", range = 7, fill = true, zone = "all" }) {
  const humidityCtx = document.getElementById("humidityChart").getContext("2d");
  const waterCtx = document.getElementById("waterChart").getContext("2d");

  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].slice(0, range);

  // Simulated data based on zone (can be dynamic later)
  const modifier = zone === "zone1" ? 1 : zone === "zone2" ? 1.2 : zone === "zone3" ? 0.8 : 1;

  const humidityData = Array.from({ length: range }, () => Math.floor((30 + Math.random() * 15) * modifier));
  const waterData = Array.from({ length: range }, () => Math.floor((8 + Math.random() * 10) * modifier));

  // Destroy old charts if needed
  if (window.humidityChart) window.humidityChart.destroy();
  if (window.waterChart) window.waterChart.destroy();

  window.humidityChart = new Chart(humidityCtx, {
    type,
    data: {
      labels,
      datasets: [{
        label: "Humidity (%)",
        data: humidityData,
        borderColor: "#4CAF50",
        backgroundColor: fill ? "rgba(76, 175, 80, 0.2)" : "transparent",
        fill: fill,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });

  window.waterChart = new Chart(waterCtx, {
    type,
    data: {
      labels,
      datasets: [{
        label: "Liters Used",
        data: waterData,
        backgroundColor: "#4CAF50"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
}

function renderSprinklerList() {
  const sprinklerList = document.getElementById("sprinkler-list");
  const sprinklers = JSON.parse(localStorage.getItem("puddleSprinklers") || "[]");

  sprinklerList.innerHTML = "";

  sprinklers.forEach(sprinkler => {
    const bubble = document.createElement("div");
    bubble.className = "bubble full sprinkler-status-wrapper";
  
    // Determine if this sprinkler is currently active
    const now = new Date();
    const today = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][now.getDay()];
    const currentTime = now.toTimeString().slice(0, 5);
    
    const isActive = sprinkler.settings?.days?.includes(today) &&
                     sprinkler.settings?.start &&
                     sprinkler.settings?.end &&
                     currentTime >= sprinkler.settings.start &&
                     currentTime <= sprinkler.settings.end;
  
    const nextDay = sprinkler.settings.days?.[0] || "—";
    const nextTime = sprinkler.settings.start || "--:--";

  
    bubble.innerHTML = `
      <div class="sprinkler-status-dot ${isActive ? "on" : "off"}"></div>
      <h3>${sprinkler.name}</h3>
      <p>Zone: ${sprinkler.zone}</p>
      <p>Next Activation: ${nextDay} – ${nextTime}</p>
      <div class="bubble full save-bubble" onclick="openSprinklerSettings('${sprinkler.id}')">Edit</div>
    `;
  
    sprinklerList.appendChild(bubble);
  });  
}


const deleteBtn = document.getElementById("delete-sprinkler");

if (deleteBtn) {
  deleteBtn.addEventListener("click", () => {
    const id = document.getElementById("sprinkler-settings").dataset.editingId;
    let sprinklers = JSON.parse(localStorage.getItem("puddleSprinklers") || "[]");
    sprinklers = sprinklers.filter(s => s.id !== id);

    localStorage.setItem("puddleSprinklers", JSON.stringify(sprinklers));

    renderSprinklerList();
    showSection("sprinkler");
    showTemporaryMessage("Sprinkler deleted ❌");
  });
}


function renderZoneList() {
  const zoneList = document.getElementById("zone-list");
  const zones = JSON.parse(localStorage.getItem("puddleZones") || "[]");
  const sprinklers = JSON.parse(localStorage.getItem("puddleSprinklers") || "[]");

  zoneList.innerHTML = "";

  zones.forEach(zone => {
    const zoneBlock = document.createElement("div");
    zoneBlock.className = "bubble full";
    const zoneSprinklers = sprinklers.filter(s => s.zone === zone.name);

    zoneBlock.innerHTML = `
      <h3>${zone.name}</h3>
      <p>${zoneSprinklers.length === 0
        ? "No sprinklers assigned"
        : "Sprinklers: " + zoneSprinklers.map(s => s.name).join(", ")}</p>
      <div class="bubble full save-bubble" onclick="openZoneSettings('${zone.name}')">Edit</div>
    `;
    zoneList.appendChild(zoneBlock);
  });
}

const addZoneBtn = document.getElementById("add-zone-button");
if (addZoneBtn) {
  addZoneBtn.addEventListener("click", () => {
    const name = prompt("Enter new zone name:");
    if (!name) return;

    const zones = JSON.parse(localStorage.getItem("puddleZones") || "[]");
    if (zones.find(z => z.name === name)) {
      showTemporaryMessage("Zone already exists ❗");
      return;
    }

    zones.push({ name });
    localStorage.setItem("puddleZones", JSON.stringify(zones));
    renderZoneList();
    showTemporaryMessage("Zone added ✅");
  });
}

const submitZoneBtn = document.getElementById("submit-zone");

if (submitZoneBtn) {
  submitZoneBtn.addEventListener("click", () => {
    const name = document.getElementById("zone-name").value.trim();
    if (!name) {
      showTemporaryMessage("Please enter a name.");
      return;
    }

    const zones = JSON.parse(localStorage.getItem("puddleZones") || "[]");

    if (zones.find(z => z.name.toLowerCase() === name.toLowerCase())) {
      showTemporaryMessage("Zone already exists ❗");
      return;
    }

    zones.push({ name });
    localStorage.setItem("puddleZones", JSON.stringify(zones));

    document.getElementById("zone-name").value = "";
    showSection("zones");
    renderZoneList();
    showTemporaryMessage("Zone added ✅");
  });
}

function openZoneSettings(name) {
  document.getElementById("zone-settings-title").textContent = `Edit ${name}`;
  document.getElementById("zone-edit-name").value = name;
  document.getElementById("zone-settings").dataset.editingName = name;
  showSection("zone-settings");
}

const saveZoneBtn = document.getElementById("save-zone-settings");

if (saveZoneBtn) {
  saveZoneBtn.addEventListener("click", () => {
    const originalName = document.getElementById("zone-settings").dataset.editingName;
    const newName = document.getElementById("zone-edit-name").value.trim();

    if (!newName) {
      showTemporaryMessage("Please enter a name.");
      return;
    }

    const zones = JSON.parse(localStorage.getItem("puddleZones") || "[]");
    const existing = zones.find(z => z.name.toLowerCase() === newName.toLowerCase());

    if (existing && existing.name !== originalName) {
      showTemporaryMessage("Zone name already exists ❗");
      return;
    }

    // Update name
    const zone = zones.find(z => z.name === originalName);
    if (!zone) return;
    zone.name = newName;

    // Update any assigned sprinklers too
    const sprinklers = JSON.parse(localStorage.getItem("puddleSprinklers") || "[]");
    sprinklers.forEach(s => {
      if (s.zone === originalName) s.zone = newName;
    });

    localStorage.setItem("puddleZones", JSON.stringify(zones));
    localStorage.setItem("puddleSprinklers", JSON.stringify(sprinklers));

    renderZoneList();
    renderSprinklerList();
    showSection("zones");
    showTemporaryMessage("Zone updated ✅");
  });
}


const deleteZoneBtn = document.getElementById("delete-zone");

if (deleteZoneBtn) {
  deleteZoneBtn.addEventListener("click", () => {
    const name = document.getElementById("zone-settings").dataset.editingName;

    let zones = JSON.parse(localStorage.getItem("puddleZones") || "[]");
    zones = zones.filter(z => z.name !== name);
    localStorage.setItem("puddleZones", JSON.stringify(zones));

    // Unassign sprinklers
    const sprinklers = JSON.parse(localStorage.getItem("puddleSprinklers") || "[]");
    sprinklers.forEach(s => {
      if (s.zone === name) s.zone = "";
    });
    localStorage.setItem("puddleSprinklers", JSON.stringify(sprinklers));

    renderZoneList();
    renderSprinklerList();
    showSection("zones");
    showTemporaryMessage("Zone deleted ❌");
  });
}

function updateWeatherBubble() {
  const weatherBubble = document.getElementById("weather-bubble");
  const conditions = ["Sunny ☀️", "Cloudy ☁️", "Rainy 🌧️"];
  const temp = Math.floor(Math.random() * 10 + 18); // 18–27°C
  const condition = conditions[Math.floor(Math.random() * conditions.length)];

  weatherBubble.innerHTML = `
    <h3>Weather</h3>
    <p>${condition}<br>${temp}°C</p>
  `;
}

function updateStatusBubble() {
  const statusBubble = document.getElementById("status-bubble");
  const sprinklers = JSON.parse(localStorage.getItem("puddleSprinklers") || "[]");
  const now = new Date();
  const today = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][now.getDay()];
  const currentTime = now.toTimeString().slice(0, 5);

  let anyActive = false;
  let nextTime = null;

  sprinklers.forEach(s => {
    const isToday = s.settings?.days?.includes(today);
    const start = s.settings?.start;
    const end = s.settings?.end;

    if (isToday && start && end) {
      if (currentTime >= start && currentTime <= end) {
        anyActive = true;
      }

      if (!nextTime || start < nextTime) {
        nextTime = `${today} – ${start}`;
      }
    }
  });

  statusBubble.innerHTML = `
    <h3>Status</h3>
    <p>Sprinklers: <strong>${anyActive ? "On" : "Off"}</strong><br>
    Next: ${nextTime || "—"}</p>
  `;
}

function populateZoneDropdown(selectId, placeholder = "Select a zone") {
  const select = document.getElementById(selectId);
  if (!select) return;

  select.innerHTML = `<option value="">${placeholder}</option>`;

  const zones = JSON.parse(localStorage.getItem("puddleZones") || "[]");
  zones.forEach(zone => {
    const opt = document.createElement("option");
    opt.value = zone.name;
    opt.textContent = zone.name;
    select.appendChild(opt);
  });
}


