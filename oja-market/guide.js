// Makes the page easy to use at a glance: "tap to ask" example questions, a two-step
// assistant setup guide that ticks itself off, a floating "Ask" button on phones, and (on
// shop pages) a cart bar. It only adds shortcuts: everything still works without it.
import { App } from "./script.js";

/**
 * Wires the page's shortcuts once the page and the assistant have loaded.
 */
class Guide {
  /**
   * Start every shortcut the page has markup for.
   */
  static start() {
    document.addEventListener("click", Guide.onClick);
    Guide.watchKey();
    Guide.floatingAsk();
    Guide.cartBar();
  }

  /**
   * Handle clicks on [data-ask] example questions and [data-open-settings] buttons.
   *
   * :param event: The click event.
   */
  static onClick(event) {
    const ask = event.target.closest("[data-ask]");
    if (ask) {
      event.preventDefault();
      Guide.prefill(ask.getAttribute("data-ask"));
      return;
    }
    if (event.target.closest("[data-open-settings]")) {
      event.preventDefault();
      Guide.openSettings();
    }
  }

  /**
   * Scroll to the assistant and put a question in its box, ready to send. If no AI key is
   * set yet, open the settings instead, so the visitor sees the one step left.
   *
   * :param question: The question to put in the box.
   */
  static prefill(question) {
    const input = document.querySelector("#ns-input");
    if (!input) {
      document.querySelector("#assistant").scrollIntoView({ behavior: "smooth" });
      return;
    }
    input.value = question;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    if (!Guide.hasKey()) {
      Guide.openSettings();
      return;
    }
    input.scrollIntoView({ behavior: "smooth", block: "center" });
    input.focus({ preventScroll: true });
  }

  /**
   * Open the AI model settings and bring them into view.
   */
  static openSettings() {
    const settings = document.querySelector(".assistant-settings");
    if (settings) {
      settings.open = true;
      settings.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /**
   * Whether the visitor has connected an AI provider.
   *
   * :return: True when the assistant has a real key.
   */
  static hasKey() {
    const engine = window.__nsweb && window.__nsweb.engine;
    return !!(engine && engine.byokKey && engine.byokKey !== "demo");
  }

  /**
   * Tick off step 1 of the setup guide once a key is set, checking every second.
   */
  static watchKey() {
    const steps = document.querySelector(".setup");
    if (!steps) {
      return;
    }
    const check = () => {
      const ready = Guide.hasKey();
      steps.classList.toggle("is-ready", ready);
      const label = steps.querySelector("[data-key-label]");
      if (label) {
        label.textContent = ready ? "Connected ✓" : "Connect a free AI key";
      }
    };
    check();
    setInterval(check, 1000);
  }

  /**
   * Show the floating "Ask" button on phones until the assistant is on screen.
   */
  static floatingAsk() {
    const button = document.querySelector(".float-ask");
    const assistant = document.querySelector("#assistant");
    if (!button || !assistant || !("IntersectionObserver" in window)) {
      return;
    }
    const watcher = new IntersectionObserver((entries) => {
      button.classList.toggle("is-hidden", entries[0].isIntersecting || window.scrollY < 200);
    });
    watcher.observe(assistant);
    window.addEventListener("scroll", () => {
      const away = window.scrollY < 200 || assistant.getBoundingClientRect().top < window.innerHeight;
      button.classList.toggle("is-hidden", away);
    }, { passive: true });
  }

  /**
   * On shop pages, show a bar with the number of plates and the total while the cart has
   * something in it and the order form is not on screen.
   */
  static cartBar() {
    const bar = document.querySelector(".cart-bar");
    const cart = document.querySelector("#cart");
    if (!bar || !cart || !App.page || !App.page.cart) {
      return;
    }
    let cartVisible = false;
    const update = () => {
      let count = 0;
      for (const quantity of App.page.cart.values()) {
        count += quantity;
      }
      bar.querySelector("[data-cart-count]").textContent = `${count} ${count === 1 ? "plate" : "plates"}`;
      bar.querySelector("[data-cart-total]").textContent = App.money(App.page.cartTotal());
      bar.classList.toggle("is-hidden", count === 0 || cartVisible);
    };
    new MutationObserver(update).observe(document.querySelector("#cart-items"), { childList: true, subtree: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        cartVisible = entries[0].isIntersecting;
        update();
      }).observe(cart);
    }
    update();
  }
}

Guide.start();
