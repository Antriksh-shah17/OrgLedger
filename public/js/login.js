import { getSession, setSession } from "./api.js";

const form = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginBtn = document.getElementById("login-btn");
const message = document.getElementById("login-message");

const activeSession = getSession();
if (activeSession?.token) {
  window.location.replace("/ui/dashboard.html");
}

const setMessage = (text, isError = true) => {
  message.textContent = text;
  message.style.color = isError ? "#b91c1c" : "#0f766e";
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  setMessage("");
  loginBtn.disabled = true;
  loginBtn.textContent = "Signing in...";

  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: emailInput.value.trim(),
        password: passwordInput.value
      })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Invalid login");
    }

    setSession({
      token: data.token,
      user: {
        _id: data.user?._id,
        name: data.user?.name,
        email: data.user?.email,
        role: data.user?.role
      }
    });

    setMessage("Login successful. Redirecting...", false);
    setTimeout(() => {
      window.location.replace("/ui/dashboard.html");
    }, 350);
  } catch (error) {
    setMessage(error.message || "Unable to login");
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = "Login";
  }
});

// Handle credential card clicks
document.querySelectorAll(".credential-card").forEach(card => {
  card.addEventListener("click", (e) => {
    e.preventDefault();
    const email = card.dataset.email;
    const password = card.dataset.password;
    
    emailInput.value = email;
    passwordInput.value = password;
    
    // Scroll to form and focus
    form.scrollIntoView({ behavior: "smooth", block: "center" });
    loginBtn.focus();
  });
});
