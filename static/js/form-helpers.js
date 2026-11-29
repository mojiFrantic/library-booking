(function () {
  "use strict";

  // ---------- Show/hide button for password fields ----------
  function addPasswordToggle(input) {
    var group = document.createElement("div");
    group.className = "input-group";
    input.parentNode.insertBefore(group, input);
    group.appendChild(input);

    var button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-outline-secondary";
    button.textContent = "Show";
    button.setAttribute("aria-label", "Show password");
    button.setAttribute("aria-pressed", "false");
    group.appendChild(button);

    button.addEventListener("click", function () {
      var willShow = input.type === "password";
      input.type = willShow ? "text" : "password";
      button.textContent = willShow ? "Hide" : "Show";
      button.setAttribute("aria-label", willShow ? "Hide password" : "Show password");
      button.setAttribute("aria-pressed", willShow ? "true" : "false");
    });
  }

  // ---------- "New image" button for the captcha ----------
  function addCaptchaRefresh(image) {
    var url = document.body.dataset.captchaRefreshUrl;
    var form = image.closest("form");
    if (!url || !form) {
      return;
    }
    var keyInput = form.querySelector("input[name$='captcha_0']");
    var textInput = form.querySelector("input[name$='captcha_1']");
    if (!keyInput || !textInput) {
      return;
    }

    textInput.classList.add("form-control");
    textInput.setAttribute("autocomplete", "off");

    var row = document.createElement("div");
    row.className = "d-flex align-items-center gap-2 mb-2";
    image.parentNode.insertBefore(row, image);
    row.appendChild(image);

    var label = "\u21BB New image";
    var button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-outline-secondary btn-sm";
    button.textContent = label;
    button.setAttribute("aria-label", "Get a new captcha image");
    row.appendChild(button);

    button.addEventListener("click", function () {
      button.disabled = true;
      fetch(url, {
        headers: { "X-Requested-With": "XMLHttpRequest" },
        cache: "no-store",
        credentials: "same-origin",
      })
        .then(function (response) {
          if (!response.ok) {
            throw new Error("Unexpected status " + response.status);
          }
          return response.json();
        })
        .then(function (data) {
          image.src = data.image_url;
          keyInput.value = data.key;
          textInput.value = "";
          textInput.focus();
          button.textContent = label;
        })
        .catch(function () {
          button.textContent = "Could not refresh. Try again";
        })
        .finally(function () {
          button.disabled = false;
        });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("input[type='password']").forEach(addPasswordToggle);
    document.querySelectorAll("img.captcha").forEach(addCaptchaRefresh);
  });
})();