/* =========================
   LUCKY STORE
   ========================= */

/* IMPORTANT:
   Replace this with your Flutterwave TEST public key later.
*/
const FLW_PUBLIC_KEY = "YOUR_FLUTTERWAVE_PUBLIC_KEY";

/* Currency rates are illustrative.
   NGN is the base currency.
*/
const currencies = {
  NGN: {
    symbol: "₦",
    rate: 1
  },
  USD: {
    symbol: "$",
    rate: 0.00067
  },
  GBP: {
    symbol: "£",
    rate: 0.00050
  },
  EUR: {
    symbol: "€",
    rate: 0.00058
  }
};

let cart = [];
let selectedCategory = "all";

/* =========================
   MOBILE MENU
   ========================= */

function toggleMenu() {
  const nav = document.getElementById("navMenu");

  if (nav) {
    nav.classList.toggle("show");
  }
}

/* =========================
   CART
   ========================= */

function addToCart(name, price) {
  const existing = cart.find(function(item) {
    return item.name === name;
  });

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      name: name,
      price: price,
      quantity: 1
    });
  }

  updateCart();

  alert(name + " added to cart.");
}

function changeQuantity(index, amount) {
  if (!cart[index]) {
    return;
  }

  cart[index].quantity += amount;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  updateCart();
}

function removeItem(index) {
  if (!cart[index]) {
    return;
  }

  cart.splice(index, 1);
  updateCart();
}

function getSubtotal() {
  let subtotal = 0;

  cart.forEach(function(item) {
    subtotal += item.price * item.quantity;
  });

  return subtotal;
}

function getDelivery() {
  if (cart.length === 0) {
    return 0;
  }

  return 3000;
}

function getTotal() {
  return getSubtotal() + getDelivery();
}

/* =========================
   MONEY
   ========================= */

function formatMoney(amount) {
  const currencyElement = document.getElementById("currency");

  const currency = currencyElement
    ? currencyElement.value
    : "NGN";

  const data = currencies[currency];

  if (!data) {
    return "₦" + Math.round(amount).toLocaleString();
  }

  const converted = amount * data.rate;

  return data.symbol + Math.round(converted).toLocaleString();
}

/* =========================
   UPDATE CART
   ========================= */

function updateCart() {
  const cartItems = document.getElementById("cartItems");
  const cartCount = document.getElementById("cartCount");
  const subtotal = document.getElementById("subtotal");
  const delivery = document.getElementById("delivery");
  const total = document.getElementById("total");

  let itemCount = 0;

  cart.forEach(function(item) {
    itemCount += item.quantity;
  });

  if (cartCount) {
    cartCount.textContent = itemCount;
  }

  if (cart.length === 0) {

    if (cartItems) {
      cartItems.innerHTML = `
        <div class="empty-cart">
          <div>🛒</div>
          <h3>Your cart is empty</h3>
          <p>Add a product from the shop to get started.</p>
        </div>
      `;
    }

  } else {

    let html = "";

    cart.forEach(function(item, index) {

      const itemTotal = item.price * item.quantity;

      html += `
        <div class="cart-item">

          <div class="cart-item-info">
            <h4>${escapeHTML(item.name)}</h4>
            <p>${formatMoney(itemTotal)}</p>
          </div>

          <div class="quantity">
            <button onclick="changeQuantity(${index}, -1)">−</button>

            <strong>${item.quantity}</strong>

            <button onclick="changeQuantity(${index}, 1)">+</button>

            <button
              class="remove-btn"
              onclick="removeItem(${index})"
            >
              Remove
            </button>
          </div>

        </div>
      `;
    });

    if (cartItems) {
      cartItems.innerHTML = html;
    }
  }

  if (subtotal) {
    subtotal.textContent = formatMoney(getSubtotal());
  }

  if (delivery) {
    delivery.textContent = formatMoney(getDelivery());
  }

  if (total) {
    total.textContent = formatMoney(getTotal());
  }
}

/* =========================
   CURRENCY
   ========================= */

function changeCurrency() {
  updateCurrency();
  updateCart();
}

function updateCurrency() {
  const prices = document.querySelectorAll(".price");

  prices.forEach(function(priceElement) {

    const basePrice = Number(
      priceElement.getAttribute("data-price")
    );

    if (!isNaN(basePrice)) {
      priceElement.textContent = formatMoney(basePrice);
    }
  });
}

/* =========================
   SEARCH + CATEGORY
   ========================= */

function setCategory(category, button) {
  selectedCategory = category;

  const buttons = document.querySelectorAll(".category");

  buttons.forEach(function(btn) {
    btn.classList.remove("active");
  });

  if (button) {
    button.classList.add("active");
  }

  filterProducts();
}

function filterProducts() {
  const searchElement = document.getElementById("searchInput");

  const searchText = searchElement
    ? searchElement.value.toLowerCase().trim()
    : "";

  const products = document.querySelectorAll(".product");

  products.forEach(function(product) {

    const category = product.getAttribute("data-category") || "";
    const name = product.getAttribute("data-name") || "";

    const categoryMatch =
      selectedCategory === "all" ||
      category === selectedCategory;

    const searchMatch =
      name.includes(searchText);

    if (categoryMatch && searchMatch) {
      product.style.display = "";
    } else {
      product.style.display = "none";
    }
  });
}

/* =========================
   SCROLL TO CART
   ========================= */

function scrollToCart() {
  const cartSection = document.getElementById("cart");

  if (cartSection) {
    cartSection.scrollIntoView({
      behavior: "smooth"
    });
  }
}

/* =========================
   CUSTOMER DETAILS
   ========================= */

function getCustomerDetails() {

  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const country = document.getElementById("country").value;
  const address = document.getElementById("address").value.trim();

  if (!name || !phone || !country || !address) {
    alert("Please fill in all your delivery details.");
    return null;
  }

  return {
    name: name,
    phone: phone,
    country: country,
    address: address
  };
}

/* =========================
   WHATSAPP ORDER
   ========================= */

function orderWhatsApp() {

  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }

  const customer = getCustomerDetails();

  if (!customer) {
    return;
  }

  let message = "Hello Lucky, I want to place an order.%0A%0A";

  message += "Customer: " + encodeURIComponent(customer.name) + "%0A";
  message += "Phone: " + encodeURIComponent(customer.phone) + "%0A";
  message += "Country: " + encodeURIComponent(customer.country) + "%0A";
  message += "Address: " + encodeURIComponent(customer.address) + "%0A%0A";

  message += "ORDER:%0A";

  cart.forEach(function(item) {

    message +=
      encodeURIComponent(item.name) +
      " x " +
      item.quantity +
      " = " +
      encodeURIComponent(formatMoney(item.price * item.quantity)) +
      "%0A";
  });

  message += "%0A";
  message += "Subtotal: " + encodeURIComponent(formatMoney(getSubtotal())) + "%0A";
  message += "Delivery: " + encodeURIComponent(formatMoney(getDelivery())) + "%0A";
  message += "Total: " + encodeURIComponent(formatMoney(getTotal()));

  const whatsappURL =
    "https://wa.me/2348122788469?text=" + message;

  window.open(whatsappURL, "_blank");
}

/* =========================
   FLUTTERWAVE PAYMENT
   ========================= */

function payNow() {

  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }

  const customer = getCustomerDetails();

  if (!customer) {
    return;
  }

  if (
    FLW_PUBLIC_KEY === "YOUR_FLUTTERWAVE_PUBLIC_KEY" ||
    FLW_PUBLIC_KEY.trim() === ""
  ) {
    alert(
      "Payment is not connected yet. Add your Flutterwave TEST public key first."
    );

    return;
  }

  if (
    typeof FlutterwaveCheckout !== "function"
  ) {
    alert(
      "Payment system could not load. Please check your internet connection and try again."
    );

    return;
  }

  const totalNGN = getTotal();

  FlutterwaveCheckout({

    public_key: FLW_PUBLIC_KEY,

    tx_ref:
      "LUCKY-" +
      Date.now(),

    amount: totalNGN,

    currency: "NGN",

    payment_options:
      "card,banktransfer,ussd",

    customer: {
      email: "customer@example.com",
      phone_number: customer.phone,
      name: customer.name
    },

    customizations: {
      title: "Lucky Store",
      description: "Payment for Lucky order",
      logo: ""
    },

    callback: function(payment) {

      if (
        payment &&
        payment.status === "successful"
      ) {

        alert(
          "Payment successful. Your order has been received."
        );

        sendPaidOrderToWhatsApp(
          customer,
          payment
        );

      } else {

        alert(
          "Payment was not completed."
        );
      }
    },

    onclose: function() {
      console.log("Payment window closed.");
    }

  });
}

/* =========================
   PAID ORDER WHATSAPP
   ========================= */

function sendPaidOrderToWhatsApp(customer, payment) {

  let message =
    "Hello Lucky, a customer has completed payment.%0A%0A";

  message +=
    "Customer: " +
    encodeURIComponent(customer.name) +
    "%0A";

  message +=
    "Phone: " +
    encodeURIComponent(customer.phone) +
    "%0A";

  message +=
    "Country: " +
    encodeURIComponent(customer.country) +
    "%0A";

  message +=
    "Address: " +
    encodeURIComponent(customer.address) +
    "%0A%0A";

  message += "ORDER:%0A";

  cart.forEach(function(item) {

    message +=
      encodeURIComponent(item.name) +
      " x " +
      item.quantity +
      "%0A";
  });

  message += "%0A";

  message +=
    "Total: " +
    encodeURIComponent(formatMoney(getTotal())) +
    "%0A";

  if (payment && payment.transaction_id) {

    message +=
      "Transaction ID: " +
      encodeURIComponent(payment.transaction_id);
  }

  const url =
    "https://wa.me/2348122788469?text=" +
    message;

  window.open(url, "_blank");
}

/* =========================
   SECURITY HELPER
   ========================= */

function escapeHTML(text) {

  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* =========================
   START STORE
   ========================= */

document.addEventListener("DOMContentLoaded", function() {

  updateCart();
  updateCurrency();
  filterProducts();

});