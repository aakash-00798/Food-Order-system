const logDiv = document.getElementById("log");
const orderInfo = document.getElementById("orderInfo");
const orderIdSpan = document.getElementById("orderId");
const orderStatusSpan = document.getElementById("orderStatus");

function log(msg, type = "") {
  const p = document.createElement("p");
  p.textContent = msg;
  if (type) p.classList.add(type);
  logDiv.appendChild(p);
  logDiv.scrollTop = logDiv.scrollHeight;
}

async function placeOrder() {
  logDiv.innerHTML = "";
  orderInfo.classList.add("hidden");
  const restaurantName = document.getElementById("restaurantName").value.trim();

  if (!restaurantName) {
    log("❌ Please enter a restaurant name", "error");
    return;
  }

  log(`Searching & ordering at "${restaurantName}"...`);
  const res = await fetch("/order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ restaurantName }),
  });
  const data = await res.json();

  if (data.success) {
    log(`✅ ${data.message}`, "success");
    if (data.orderId) {
      orderInfo.classList.remove("hidden");
      orderIdSpan.textContent = data.orderId;
      await refreshStatus();
    }
  } else {
    log(`❌ ${data.error}`, "error");
    if (data.orderId) {
      orderInfo.classList.remove("hidden");
      orderIdSpan.textContent = data.orderId;
      await refreshStatus();
    }
  }
}

async function refreshStatus() {
  const id = orderIdSpan.textContent;
  if (!id || id === "—") return;
  const res = await fetch(`/order/${id}`);
  const data = await res.json();
  if (data.success) {
    orderStatusSpan.textContent = data.order.status;
    // also mirror latest logs in the box
    logDiv.innerHTML = "";
    data.order.logs.forEach((l) => {
      const type = l.toLowerCase().includes("failed") ? "error" : "success";
      log(l, type);
    });
  } else {
    log(`⚠️ ${data.error}`, "error");
  }
}

document.getElementById("btnOrder").addEventListener("click", placeOrder);
document.getElementById("btnRefresh").addEventListener("click", refreshStatus);
