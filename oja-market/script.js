// Ọjà Lagos's page: the directory of shops in the market network and their links.
// The page's own filter buttons, and the assistant (site-actions.js), read the same data
// from App, so both show the same shops.

/**
 * Runs the Ọjà Lagos market page.
 *
 * The directory is public data. Each shop runs its own agentic website: this page lists
 * it, links to it, and the market assistant asks the shop's own assistant for its live
 * menu, prices and hours. Ọjà Lagos keeps no prices or stock of its own.
 */
export class App {
  /**
   * The shops in the market network. "assistant" is the name of the shop's agent network,
   * which the market assistant calls as a partner. Each shop's facts (menu, prices,
   * hours) live on the shop's own site, not here.
   */
  static SHOPS = [
    {
      id: "mama_tee_kitchen",
      name: "Mama Tee's Kitchen",
      category: "Food",
      area: "Yaba",
      offers: "Home-style Nigerian dishes (jollof, swallow and soups, beans and moi moi) for pickup, or delivery in Yaba, Surulere and Ebute Metta.",
      site: "https://mama-tee-kitchen-lagos.netlify.app/",
      assistant: "mama_tee_kitchen",
    },
  ];

  /**
   * Facts that only the page's HTML holds, by topic, with the id of the element that
   * holds each one.
   */
  static FACTS = {
    demo: "demo-note",
    howItWorks: "how-note",
    joining: "join-note",
  };

  /**
   * The page object that the page and site-actions.js share. Set once below.
   */
  static page = null;

  /**
   * A fixed clock for tests, as a date-time string, or null for the real clock.
   */
  static fixedNow = null;

  /**
   * Find the page's elements and show every category.
   */
  constructor() {
    this.category = "All";
    this.list = document.querySelector("#shop-list");
    this.filters = document.querySelector("#shop-filters");
  }

  /**
   * Return the current time, or the fixed test clock when one is set.
   *
   * :return: The current date and time.
   */
  static now() {
    return App.fixedNow === null ? new Date() : new Date(App.fixedNow);
  }

  /**
   * Collapse the white space in page text, as a reader sees it.
   *
   * :param text: The text.
   * :return: The text on one line, trimmed.
   */
  static plain(text) {
    return String(text).replace(/\s+/g, " ").trim();
  }

  /**
   * Create an element with optional text and class. textContent keeps data as text.
   *
   * :param tag: The tag name.
   * :param text: The text, or undefined for none.
   * :param className: The class, or undefined for none.
   * :return: The new element.
   */
  static element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) {
      node.textContent = text;
    }
    if (className) {
      node.className = className;
    }
    return node;
  }

  /**
   * List the categories in the directory, in the order shops first use them.
   *
   * :return: The category names.
   */
  static categories() {
    const names = [];
    for (const shop of App.SHOPS) {
      if (!names.includes(shop.category)) {
        names.push(shop.category);
      }
    }
    return names;
  }

  /**
   * Render the filter buttons and the directory.
   */
  start() {
    for (const name of ["All", ...App.categories()]) {
      const button = App.element("button", name, "chip");
      button.type = "button";
      button.setAttribute("aria-pressed", String(name === this.category));
      button.addEventListener("click", this.showCategory.bind(this, name));
      this.filters.append(button);
    }
    this.render();
  }

  /**
   * Show only the shops in one category, or every shop for "All".
   *
   * :param name: The category, or "All".
   */
  showCategory(name) {
    this.category = name;
    for (const button of this.filters.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button.textContent === name));
    }
    this.render();
  }

  /**
   * Rebuild the directory for the chosen category.
   */
  render() {
    this.list.replaceChildren();
    for (const shop of App.SHOPS) {
      if (this.category !== "All" && shop.category !== this.category) {
        continue;
      }
      const card = App.element("article", undefined, "shop-card");
      const tags = App.element("p", undefined, "shop-tags");
      tags.append(App.element("span", shop.category, "tag"), App.element("span", shop.area, "tag tag-area"));
      const link = App.element("a", `Visit ${shop.name}`, "shop-link");
      link.href = shop.site;
      card.append(tags, App.element("h3", shop.name), App.element("p", shop.offers), link);
      this.list.append(card);
    }
  }

  /**
   * Read the page's data for the assistant: today, the directory and the page's facts.
   *
   * :return: The state as plain JSON, with copies rather than live objects.
   */
  getState() {
    return {
      today: App.today(),
      shops: App.shopsState(),
      pageFacts: App.factsIn(document),
    };
  }

  /**
   * Describe today, Lagos time on the visitor's clock.
   *
   * :return: The date as YYYY-MM-DD, the same day with its weekday, and the time as HH:MM.
   */
  static today() {
    const now = App.now();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    return {
      date: `${now.getFullYear()}-${month}-${day}`,
      day: new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(now),
      time: `${hours}:${minutes}`,
    };
  }

  /**
   * Describe the directory: each shop with its site link and the partner tool that asks
   * its assistant.
   *
   * :return: One entry per shop.
   */
  static shopsState() {
    const shops = [];
    for (const shop of App.SHOPS) {
      shops.push({
        id: shop.id,
        name: shop.name,
        category: shop.category,
        area: shop.area,
        offers: shop.offers,
        site: shop.site,
        assistantTool: shop.assistant,
      });
    }
    return shops;
  }

  /**
   * Read the page's facts from a document of the page.
   *
   * :param doc: The page's document.
   * :return: The facts by topic, each with its text and links.
   */
  static factsIn(doc) {
    const facts = {};
    for (const [topic, id] of Object.entries(App.FACTS)) {
      facts[topic] = App.fact(doc.querySelector(`#${id}`));
    }
    return facts;
  }

  /**
   * Read one page element's text and the address of each link in it.
   *
   * :param element: The element.
   * :return: The text and the links.
   */
  static fact(element) {
    const links = [];
    for (const link of element.querySelectorAll("a")) {
      links.push({
        text: App.plain(link.textContent),
        href: link.href,
      });
    }
    return {
      text: App.plain(element.textContent),
      links: links,
    };
  }
}

// Start only on the market page.
if (typeof document !== "undefined" && document.querySelector("#shop-list")) {
  App.page = new App();
  App.page.start();
}
