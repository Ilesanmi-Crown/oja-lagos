// Motion for the page: smooth scrolling (Lenis), headline and scroll reveals, spotlight
// cards (GSAP + ScrollTrigger), and each site's own touches. It only decorates the page:
// it never changes the page's words, data or the assistant, and it does nothing at all when
// the visitor asks their device for reduced motion.
//
// index.html marks <html class="motion"> early so elements can start hidden without a
// flash, and removes the mark after a few seconds if this module never runs, so the page is
// never left blank. GSAP and ScrollTrigger load as classic scripts (window.gsap).
import Lenis from "./vendor/lenis.min.mjs";

/**
 * Wires every effect on the page once, after the page script has rendered it.
 */
class Motion {
  /**
   * Start the effects, or show the page as it is when motion is off or GSAP is missing.
   */
  static start() {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gsap = window.gsap;
    if (reduce || !gsap || !window.ScrollTrigger) {
      root.classList.remove("motion");
      return;
    }
    gsap.registerPlugin(window.ScrollTrigger);
    root.classList.add("motion-ready");
    Motion.smoothScroll(gsap);
    Motion.splitHeadlines(gsap);
    Motion.reveals(gsap);
    Motion.spotlights();
    Motion.market(gsap);
    Motion.kitchen(gsap);
  }

  /**
   * Smooth scrolling with Lenis, driven by GSAP's clock so ScrollTrigger stays in step.
   * Touch scrolling stays native; the assistant's chat keeps its own scrolling.
   *
   * :param gsap: The GSAP instance.
   */
  static smoothScroll(gsap) {
    for (const node of document.querySelectorAll("#agent-app, [data-ns-slot='chat']")) {
      node.setAttribute("data-lenis-prevent", "");
    }
    const lenis = new Lenis({ autoRaf: false, anchors: { offset: -72 } });
    lenis.on("scroll", window.ScrollTrigger.update);
    gsap.ticker.add(Motion.tick.bind(null, lenis));
    gsap.ticker.lagSmoothing(0);
  }

  /**
   * Advance Lenis on each GSAP frame.
   *
   * :param lenis: The Lenis instance.
   * :param time: GSAP's time in seconds.
   */
  static tick(lenis, time) {
    lenis.raf(time * 1000);
  }

  /**
   * Split each [data-split] headline into words, keep the words readable to screen
   * readers through aria-label, and blur-rise them in one after another.
   *
   * :param gsap: The GSAP instance.
   */
  static splitHeadlines(gsap) {
    for (const heading of document.querySelectorAll("[data-split]")) {
      heading.setAttribute("aria-label", heading.textContent.replace(/\s+/g, " ").trim());
      const words = [];
      for (const node of Array.from(heading.childNodes)) {
        if (node.nodeType === Node.TEXT_NODE) {
          const parts = node.textContent.split(/(\s+)/);
          const pieces = [];
          for (const part of parts) {
            if (!part) {
              continue;
            }
            if (/^\s+$/.test(part)) {
              pieces.push(document.createTextNode(" "));
              continue;
            }
            const word = document.createElement("span");
            word.className = "split-word";
            word.setAttribute("aria-hidden", "true");
            word.textContent = part;
            pieces.push(word);
            words.push(word);
          }
          node.replaceWith(...pieces);
        }
      }
      gsap.fromTo(words, { yPercent: 70, opacity: 0, filter: "blur(8px)" }, {
        yPercent: 0,
        opacity: 1,
        filter: "blur(0px)",
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.07,
        delay: 0.1,
      });
    }
  }

  /**
   * Fade-rise [data-reveal] elements, and the children of [data-reveal-stagger] lists one
   * after another, as they scroll into view.
   *
   * :param gsap: The GSAP instance.
   */
  static reveals(gsap) {
    for (const node of document.querySelectorAll("[data-reveal]")) {
      gsap.fromTo(node, { opacity: 0, y: 32 }, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: { trigger: node, start: "top 88%", once: true },
      });
    }
    for (const list of document.querySelectorAll("[data-reveal-stagger]")) {
      Motion.staggerIn(gsap, list, true);
    }
  }

  /**
   * Bring a list's children in one after another, alternating sides for shop cards.
   *
   * :param gsap: The GSAP instance.
   * :param list: The list element.
   * :param onScroll: Wait until the list scrolls into view.
   */
  static staggerIn(gsap, list, onScroll) {
    const items = Array.from(list.children);
    const sides = list.hasAttribute("data-reveal-sides");
    const vars = {
      opacity: 1,
      x: 0,
      y: 0,
      duration: 0.7,
      ease: "power2.out",
      stagger: 0.09,
    };
    if (onScroll) {
      vars.scrollTrigger = { trigger: list, start: "top 85%", once: true };
    }
    gsap.fromTo(items, {
      opacity: 0,
      y: 28,
      x: sides ? gsap.utils.wrap([-40, 40]) : 0,
    }, vars);
  }

  /**
   * A soft glow that follows the pointer or finger across [data-spotlight] cards. One
   * listener on the document covers cards rendered later.
   */
  static spotlights() {
    document.addEventListener("pointermove", Motion.moveSpotlight, { passive: true });
  }

  /**
   * Move the glow of the card under the pointer.
   *
   * :param event: The pointer event.
   */
  static moveSpotlight(event) {
    const card = event.target.closest && event.target.closest("[data-spotlight] > *");
    if (!card) {
      return;
    }
    const box = card.getBoundingClientRect();
    card.style.setProperty("--spot-x", `${event.clientX - box.left}px`);
    card.style.setProperty("--spot-y", `${event.clientY - box.top}px`);
  }

  /**
   * Ọjà Lagos: the drifting Adire background, the "how it works" story played by scroll,
   * and the shop cards coming back in when a filter changes them.
   *
   * :param gsap: The GSAP instance.
   */
  static market(gsap) {
    const adire = document.querySelector(".adire");
    if (adire) {
      gsap.to(adire, { backgroundPosition: "160px 160px", duration: 40, ease: "none", repeat: -1 });
    }
    const flow = document.querySelector(".flow");
    if (flow) {
      const steps = flow.querySelectorAll(".flow-step");
      const line = flow.querySelector(".flow-line-fill");
      const story = gsap.timeline({
        scrollTrigger: { trigger: flow, start: "top 75%", end: "bottom 45%", scrub: 0.6 },
      });
      story.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: "none", duration: steps.length }, 0);
      steps.forEach(Motion.addStep.bind(null, story));
    }
    const shops = document.querySelector("#shop-list");
    if (shops) {
      new MutationObserver(Motion.staggerIn.bind(null, gsap, shops, false)).observe(shops, { childList: true });
    }
  }

  /**
   * Add one "how it works" step to the scroll story: it lights up and slides in.
   *
   * :param story: The GSAP timeline.
   * :param step: The step element.
   * :param index: Its position.
   */
  static addStep(story, step, index) {
    story.fromTo(step, { opacity: 0.25, x: 24 }, { opacity: 1, x: 0, duration: 0.8, ease: "power2.out" }, index);
    story.add(Motion.markStep.bind(null, step, true), index + 0.4);
  }

  /**
   * Mark a step as reached, so its number fills in.
   *
   * :param step: The step element.
   * :param on: Whether it is reached.
   */
  static markStep(step, on) {
    step.classList.toggle("is-on", on);
  }

  /**
   * Mama Tee's Kitchen: plates that turn as the menu scrolls, the cart total counting to
   * its new amount with a small bounce, and confetti on a placed order.
   *
   * :param gsap: The GSAP instance.
   */
  static kitchen(gsap) {
    const menu = document.querySelector("#menu-items");
    if (menu) {
      for (const [index, item] of Array.from(menu.children).entries()) {
        gsap.fromTo(item, { "--spin": index % 2 ? "25deg" : "-25deg" }, {
          "--spin": index % 2 ? "-25deg" : "25deg",
          ease: "none",
          scrollTrigger: { trigger: item, start: "top bottom", end: "bottom top", scrub: true },
        });
      }
    }
    const total = document.querySelector("#cart-total");
    if (total) {
      const counter = { shown: Motion.amount(total.textContent), busy: false };
      new MutationObserver(Motion.countTotal.bind(null, gsap, total, counter)).observe(total, { childList: true, characterData: true, subtree: true });
    }
    const confirmation = document.querySelector("#confirmation");
    if (confirmation) {
      new MutationObserver(Motion.celebrate.bind(null, gsap, confirmation)).observe(confirmation, { attributes: true, attributeFilter: ["hidden"] });
    }
  }

  /**
   * Read the naira amount in a price such as "₦9,600".
   *
   * :param text: The price text.
   * :return: The amount as a number, or 0.
   */
  static amount(text) {
    const digits = String(text).replace(/[^0-9]/g, "");
    return digits ? Number(digits) : 0;
  }

  /**
   * When the page writes a new cart total, count up or down to it and bounce the cart.
   * The page's final text is put back exactly, so nothing reads a half-counted number.
   *
   * :param gsap: The GSAP instance.
   * :param total: The total element.
   * :param counter: The amount shown and whether a count is running.
   */
  static countTotal(gsap, total, counter) {
    if (counter.busy) {
      return;
    }
    const finalText = total.textContent;
    const target = Motion.amount(finalText);
    if (target === counter.shown) {
      return;
    }
    const format = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 0, maximumFractionDigits: 0 });
    const tween = { value: counter.shown };
    counter.shown = target;
    gsap.to(tween, {
      value: target,
      duration: 0.6,
      ease: "power2.out",
      onUpdate: Motion.writeTotal.bind(null, total, counter, tween, format),
      onComplete: Motion.writeTotal.bind(null, total, counter, null, finalText),
    });
    gsap.fromTo("#cart", { scale: 1 }, { scale: 1.025, duration: 0.15, yoyo: true, repeat: 1, ease: "power1.out" });
  }

  /**
   * Write the counting total without triggering another count.
   *
   * :param total: The total element.
   * :param counter: The counter state.
   * :param tween: The tweened value, or null for the final text.
   * :param format: The number format, or the final text when tween is null.
   */
  static writeTotal(total, counter, tween, format) {
    counter.busy = true;
    total.textContent = tween ? format.format(Math.round(tween.value)) : format;
    queueMicrotask(Motion.notBusy.bind(null, counter));
  }

  /**
   * Let the next page write start a new count.
   *
   * :param counter: The counter state.
   */
  static notBusy(counter) {
    counter.busy = false;
  }

  /**
   * Burst a little confetti in Mama Tee's colours when the confirmation appears.
   *
   * :param gsap: The GSAP instance.
   * :param confirmation: The confirmation section.
   */
  static celebrate(gsap, confirmation) {
    if (confirmation.hidden) {
      return;
    }
    const colours = ["#9a3412", "#f59e0b", "#166534", "#e8a33d", "#fde9cf"];
    const layer = document.createElement("div");
    layer.className = "confetti";
    layer.setAttribute("aria-hidden", "true");
    confirmation.append(layer);
    const pieces = [];
    for (let i = 0; i < 36; i += 1) {
      const piece = document.createElement("i");
      piece.style.background = colours[i % colours.length];
      layer.append(piece);
      pieces.push(piece);
    }
    gsap.fromTo(pieces, { x: 0, y: 0, rotation: 0, opacity: 1 }, {
      x: gsap.utils.random(-180, 180, true),
      y: gsap.utils.random(-160, 40, true),
      rotation: gsap.utils.random(-360, 360, true),
      opacity: 0,
      duration: 1.6,
      ease: "power3.out",
      onComplete: layer.remove.bind(layer),
    });
  }
}

Motion.start();
