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

const dropletsEngine = window.CanvasUIDroplets;

async function initializeDroplets() {
  // HTML-in-Canvas非対応時は、ページの構造を変えずに通常表示します。
  if (!dropletsEngine.supportsHtmlInCanvas()) {
    return;
  }

  if (window.location.protocol === "file:") {
    // file:の画像・動画はcanvasから読み取れないため、同じ素材のdata URLを使用します。
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "js/droplets-media.js";
      script.addEventListener("load", resolve, { once: true });
      script.addEventListener("error", reject, { once: true });
      document.head.append(script);
    });

    const mediaSources = window.WCBDropletsMedia;
    document.querySelectorAll("img[src], video[src]").forEach((element) => {
      const embeddedSource = mediaSources[element.getAttribute("src")];
      if (embeddedSource) {
        element.src = embeddedSource;
      }
    });

    document.querySelectorAll("video[poster]").forEach((video) => {
      const embeddedPoster = mediaSources[video.getAttribute("poster")];
      if (embeddedPoster) {
        video.poster = embeddedPoster;
      }
    });
  }

  const page = document.createElement("div");
  const source = document.createElement("canvas");
  const content = document.createElement("div");
  const output = document.createElement("canvas");

  page.className = "droplets-page";
  source.className = "droplets-source";
  content.className = "droplets-content";
  output.className = "droplets-output";
  output.setAttribute("aria-hidden", "true");

  // 既存の要素を移動し、リンク・メニューのイベントや本文の構造を保ちます。
  const pageElements = Array.from(document.body.children).filter((element) => element.tagName !== "SCRIPT");
  content.append(...pageElements);
  page.append(source, content, output);
  document.body.append(page);

  const showDropletsHtml = () => {
    const scrollTop = content.scrollTop;
    const wasCapturing = page.classList.contains("is-capturing");
    page.classList.remove("is-capturing");
    source.after(content);
    source.removeAttribute("content");
    source.removeAttribute("layoutsubtree");
    content.removeAttribute("drawable");
    if (wasCapturing) {
      window.scrollTo(0, scrollTop);
    }
  };

  let droplets = null;

  try {
    // 対応ブラウザーでは動画・画像・文字をまとめて屈折用のテクスチャに取り込みます。
    page.classList.add("is-capturing");
    source.append(content);

    droplets = dropletsEngine.createDroplets({ source, content, output }, {
      intensity: 0.3,
      scale: 0.4,
      refraction: 0.2,
      fallSpeed: 0.5,
      blur: 0,
      vignette: 0,
      tintStrength: 0,
      interactionRadius: 0.3,
      interactionStrength: 0.6,
      interactionDistortion: 3,
      speed: 1,
      dropWidth: 1,
      dropLength: 1,
      wiggle: 1,
      staticDrops: 0.2,
      tint: [1, 1, 1]
    });
  } catch {
    droplets = null;
  }

  const stopDroplets = () => {
    droplets?.destroy();
    droplets = null;
    showDropletsHtml();
    output.remove();
  };

  if (droplets) {
    output.addEventListener("webglcontextlost", stopDroplets);
    window.addEventListener("beforeprint", stopDroplets, { once: true });
  } else {
    stopDroplets();
  }
}

if (document.body.hasAttribute("data-droplets") && dropletsEngine) {
  initializeDroplets().catch((error) => {
    console.warn("水滴エフェクトを初期化できなかったため、通常のページを表示します。", error);
  });
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  // section以外で構成されたページ見出し・フォームと、フッターの案内もグループに含めます。
  const revealGroupSelector = "main section, main .page-intro, main .form-section, .contact-banner";
  const revealSelector = [
    ".hero-content > *",
    ".concept-image",
    ".concept-copy > *",
    ".section-heading > *",
    ".product-grid > li",
    ".lineup-action",
    ".product-layout > .product-image",
    ".product-copy > *",
    ".form-intro",
    ".contact-form"
  ].join(", ");

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  document.querySelectorAll(revealGroupSelector).forEach((section) => {
    // DOMの順に取得し、別グループの要素や、カード・フォームなどの対象内にある要素は除きます。
    const revealItems = Array.from(section.querySelectorAll(revealSelector)).filter((item) => {
      return item.closest(revealGroupSelector) === section && !item.parentElement.closest(revealSelector);
    });

    if (revealItems.length > 0) {
      revealItems.forEach((item, index) => {
        item.classList.add("reveal-item");
        item.style.setProperty("--reveal-index", index);
      });

      section.classList.add("reveal-group");
      revealObserver.observe(section);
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
