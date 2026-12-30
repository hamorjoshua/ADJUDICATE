# The Speaking Oak

*The Year the Ford Went Under* · [Play](https://hamorjoshua.github.io/ADJUDICATE/)

The ford is gone. Both banks have come to the last dry tree. Each time you seat a beast, the reason you give decides later calls.

**Call a pair.** The rights run from highest to lowest. Ignore any trait both claimants have. The highest right left takes the seat for its beast and the other waits under it. You can’t rule against it. If no right applies, the call is open: choose either beast, grant a right to one of its traits that the other lacks, and drag that right to its place among the others.

**Plan the order.** The line above each coming pair shows who the rights would seat. It changes as you move a new right, so you can weigh the voices you gain now against the beasts you get next.

**Use the council.** When the rights favor the wrong beast, change them before you rule. Interventions marks each move that would change who can sit. Tap a portrait for its talent. Lend a beast to waive the deciding right for one call or give it up for good to renounce a right and return its waiting circle to the path. Only the voices of seated beasts count toward the target.

**Read the home and duty.** Home sets the pledge. Heathkin want a particular right in the top two. Riverkin want a right with at most one waiting. Fenkin look for a beast at the head of a waiting circle of at least two. These pledges earn two voices each. Meadowkin earn three for two or more waiting under the named right. Woodkin earn three when the beast seated just before or after them wears a particular badge. The small number beside a beast’s value is its pledge. It is gold when the pledge pays and see-through when it does not. Tap a face for the full condition.

A duty tells you what a beast can do. Guides move beasts along the path. Heralds lend their voices and return. Wardens handle rank and refusals. Stewards give up their seats. Diggers break out of waiting circles or work together under one badge. Tap a right for a reminder or use **Deals → Meet the cast** to browse by duty or home.

For example, seat Pip under Stewards. He can yield to the first beast in any waiting circle and take the last place there. Old Teasel does something more drastic. When he gives up a right he leaves for good, any beast waiting under that right can take his seat, and it gains his number permanently. Each beast can inherit only once.

## Play

Tap the deal name to reread its story or a portrait to learn about the character. A ruling shows who takes the seat, where the other beast goes and how the council total changes. The result stays on screen until you tap or click anywhere, or press Escape. You can do this during the reveal, too. Open **Rules** to turn these sequences off. They also respect reduced motion. After losing a standalone deal you can retry the same order and rank. A lost run still ends.

Tap **Tips** for a walkthrough of your own board. Use **Next** and **Back** or play a move at any time. New tips appear as you encounter new situations. **Skip tips** turns them off. Tap **Tips** to revisit the current position or open **Rules** to turn automatic tips back on or restart them. Players with a game already underway can opt in there. Tip preferences are separate from your moves and saves.

**Check a decision.** Tap a right to trace its badges, waiting beasts and matches among the visible pairs. A shared trait gives neither side a claim. Tap **Compare voices** to see why each ruling or placement changes your total, including returning lenders and other beasts’ bonuses. On a phone, switch between **Call**, **Council** and **Waiting**. Open **Interventions** to choose an effect, compare moves and review the cost before confirming. Portraits still give direct access to individual actions. An amber warning appears when every immediate ruling ends the deal short.

Portrait marks show ready actions, passive effects, scoring bonuses, effects awaiting a trigger and spent actions. Tap a portrait for the full text or open **Rules** for the key.

Open **Deals** to set a rank or meet all 48 characters. Each has a fixed portrait, name, pair of traits, value, talent and pledge. Each story draws 24 different casts of 24 beasts from the full pack. The game deals all 192 tested orders without replacement. Each rank adds at least three voices to the target. Undo stops at new information and the end of a live deal.

**New run** draws three orders. Each win offers three ribbons. Choose one to add a talent to the same position for the rest of the run, alongside the character’s own print. The rank rises by two per stage, up to 8.

**Practice** retains the original eight puzzles, optional inscriptions and full undo. Classic studies and saved decks from earlier editions keep their original guides. Choose a new deal or run to play the new cast.

See the [design notes](DESIGN.md) for the release criteria and earlier experiments.

## Running it

Node 22.18 or newer.

| Command | What it does |
| --- | --- |
| `npm ci` | Installs what the build needs |
| `npm run dev` | Serves the game while it is being worked on, without the offline parts |
| `npm test` | Replays the guides at all eight ranks and runs the rule, save and frame tests |
| `node scripts/impact.ts` | Replays all three printings with one talent removed at a time |
| `node scripts/duties.ts` | Compares opening rights and counts pledges, seats and inheritances |
| `node scripts/benchmark.ts` | Measures the fixed cast with printed, ignored and blank abilities |
| `node scripts/benchmark.ts 5 192 --archive` | Repeats the previous generated-deck benchmark |
| `npm run frame -- check` | Verifies the shared frame is unchanged |
| `npm run build` | Checks the types and builds into `dist/` |
| `npm run preview` | Serves that build, offline parts included |

Anything merged into `main` is tested, built and published at <https://hamorjoshua.github.io/ADJUDICATE/>.

## Maintenance

- `src/cast.json` holds the named cards, traits, talents, pledges and eight story themes. `src/orders.json` stores the orders, targets and top guides. Each order is a list of print keys. New games use `oak-4`. Keep the frozen `oak-1` and `oak-2` files and their order indices for saved games. `oak-4` replaced `oak-3`, which had the same cast and is not archived.
- `src/fonts` holds the digits 0–9 from Gelasio, with even heights and Georgia’s line metrics. They stand ahead of Georgia in `--serif`, whose own digits hang below the line. Gelasio is under the SIL Open Font License in the same folder.
- `src/print.ts` assigns each print a local position. `src/session.ts` manages the bag, ranks, rewards and restore checks. `src/cards.ts`, `src/game.ts` and `src/pledges.ts` define the rules.
- `src/tips.ts` chooses examples from visible cards and legal moves. `src/tour.ts` places the tips and tracks which ones have appeared.
- `src/main.ts` handles the shell. `src/stage.ts`, `src/faces.ts` and `src/world.css` draw the board using images in `public/art/`. `src/motion.ts` follows a face when it changes places.
- `src/stock.ts`, `src/view.ts`, past catalogues and guide policies remain for earlier saves, practice and comparisons. Never regenerate an existing set in place.
- The [shared frame](src/frame/README.md) handles installation, updates, safe areas and offline assets. The game keeps its own saves under `adjudicate:v1:` on the shared origin.

For an offline check, serve the production build, open it online and play one move. Wait for the worker to activate, go offline and reload. Verify the same position, then start a new deal while offline. On iPhone, check the installed app in portrait and landscape, including after reopening an update.
