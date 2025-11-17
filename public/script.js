// ======================== FETCH LM35 EVERY 2s ======================== //

setInterval(() => {
  fetch("/lm35")
    .then(res => res.json())
    .then(data => {
      const lm35Value = data.lm35;

      const time = new Date().toLocaleTimeString();
      const logBox = document.getElementById("log");

      // Kalau datanya tidak valid
      if (lm35Value === undefined || lm35Value === null) {
        console.warn("❌ LM35 invalid:", data);
        logBox.innerHTML += `[${time}] ❌ LM35 Data Invalid<br>`;
        logBox.scrollTop = logBox.scrollHeight;
        return;
      }

      // Update text
      document.getElementById("lm35_temp").textContent = lm35Value;

      // Update log
      logBox.innerHTML += `[${time}] LM35: ${lm35Value}°C<br>`;
      logBox.scrollTop = logBox.scrollHeight;

      // Update grafik
      updateLM35Graph(lm35Value);
    })
    .catch(err => console.error("LM35 Fetch error:", err));
}, 2000);


// ======================== GRAFIK LM35 ======================== //

const ctxLM35 = document.getElementById("lm35Chart").getContext("2d");

const lm35Chart = new Chart(ctxLM35, {
  type: "line",
  data: {
    labels: [],
    datasets: [{
      label: "LM35 Temperature (°C)",
      data: [],
      borderColor: "#ff5733",
      borderWidth: 2,
      tension: 0.3,
      pointRadius: 0
    }]
  },
  options: {
    responsive: true,
    scales: {
      x: {
        ticks: { color: "#ccc" },
        grid: { color: "#222" }
      },
      y: {
        ticks: { color: "#ccc" },
        grid: { color: "#222" }
      }
    },
    plugins: {
      legend: { labels: { color: "white" } }
    }
  }
});

function updateLM35Graph(val) {
  const time = new Date().toLocaleTimeString();

  lm35Chart.data.labels.push(time);
  lm35Chart.data.datasets[0].data.push(val);

  if (lm35Chart.data.labels.length > 20) {
    lm35Chart.data.labels.shift();
    lm35Chart.data.datasets[0].data.shift();
  }

  lm35Chart.update();
}
