// Registers Ọjà Lagos's one operation with the agent runtime: reading the directory.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
import { App } from "./script.js";

/**
 * Describes the market page's data as an action the market assistant can call.
 * The market takes no orders itself: each shop takes its own, in its own window.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
  }

  /**
   * Describe the read action that returns the directory and the page's facts.
   *
   * :return: The action definition.
   */
  static readStateAction() {
    return {
      name: "get_market_state",
      description: "Read the market directory (each shop's name, category, area, what it offers, its site link and the partner tool that asks its assistant), today's date and time, and the page's facts. Call it before answering which shops there are or giving a shop's link.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.readState,
    };
  }

  /**
   * Return a fresh copy of the page state.
   *
   * :return: The page state as plain JSON data.
   */
  static readState() {
    return App.page.getState();
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
