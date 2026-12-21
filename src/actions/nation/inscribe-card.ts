import { dumpDateText } from "../../dump";
import { dbidOf } from "../../state";
import type { ActionDef } from "../types";

/* Season 5 preview end (the page's data-epoch 1798318800 = 2026-12-26 21:00 UTC): inscribing closes. */
const INSCRIBE_UNTIL_MS = 1798318800 * 1000;

/* The card id is the nation's database id from the nations daily dump (state.dbids); a missing id
 * skips the step. `expand` (not buildSpec) only so a failed inscription doesn't end the run. */
export const inscribeCardAction: Omit<ActionDef, "group"> = {
  type: "inscribe-card",
  title: "Inscribe Card",
  blurb:
    "Sync the nation's Season 5 trading card to its current name, flag, banner, classification, slogan, badges, stats and region. Available until the Season 5 preview ends (26 Dec 2026, 21:00 UTC).",
  availableUntil: INSCRIBE_UNTIL_MS,
  fields: [],
  skip(_step, ctx) {
    const id = dbidOf(ctx.actor);
    if (id === undefined)
      return "Inscribe Card skipped — card id not looked up yet (Settings → Daily dump)";
    if (id === null)
      return `Inscribe Card skipped — not in the ${dumpDateText()} nations dump, so no Season 5 card`;
    return "";
  },
  async expand(_step, ctx) {
    const id = dbidOf(ctx.actor);
    if (!id) return { error: "card id unknown" };
    return {
      tolerant: true,
      requests: [
        {
          label: `Inscribe card #${id}`,
          spec: {
            kind: "server-verdict",
            path: `/template-overall=none/page=deck/card=${id}/season=5`,
            body: { confirm_modify_my_card: "1" },
          },
        },
      ],
    };
  },
};
