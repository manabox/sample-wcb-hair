const menuToggle = document.querySelector(".menu-toggle");
const mainNavigation = document.querySelector("#main-navigation");

if (menuToggle && mainNavigation) {
  const desktop = window.matchMedia("(min-width: 48rem)");

  const setMenu = (open) => {
    menuToggle.hidden = desktop.matches;
    menuToggle.setAttribute("aria-expanded", String(open));
    mainNavigation.hidden = !desktop.matches && !open;
  };

  setMenu(false);

  menuToggle.addEventListener("click", () => {
    setMenu(menuToggle.getAttribute("aria-expanded") === "false");
  });

  desktop.addEventListener("change", () => {
    const focusWasInMenu = mainNavigation.contains(document.activeElement);
    setMenu(false);

    if (focusWasInMenu && !desktop.matches) {
      menuToggle.focus();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      menuToggle.focus();
    }
  });
}

const contactForm = document.querySelector("#contact-form");

if (contactForm) {
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const formStatus = contactForm.querySelector("#form-status");
  const textFields = contactForm.querySelectorAll('input[type="text"], textarea');

  if (submitButton && formStatus) {
    textFields.forEach((field) => {
      field.addEventListener("input", () => {
        field.setCustomValidity("");
      });
    });

    contactForm.addEventListener("input", () => {
      formStatus.textContent = "";
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      // ブラウザーの必須・形式チェックに加え、空白だけの入力を防ぎます。
      textFields.forEach((field) => {
        if (!field.value.trim()) {
          field.setCustomValidity("空白以外の文字を入力してください。");
        }
      });

      if (contactForm.reportValidity()) {
        formStatus.textContent = "入力内容を確認できました。デモのため送信は行いません。";
      }
    });

    submitButton.disabled = false;
  }
}
