# Adjudicate

You write every law in the code. Cite a precedent or give either party a new ground for winning. The highest law you rule against gets a dissent seal. The oldest applicable seal binds a later hearing.

The ranked code sits above the parties. The next two cases sit below them. Tap any card to read its text. Lend a winner to plead, discard it to repeal, or call an Appeal out of a file to change who is on trial. Reach the target with the cards still in Chambers.

## Play

A new game draws from **192 verified shuffles**. Every card carries text. Choose a starting rank under **Deals**. The eight ranks raise the target on each shuffle. Retrying draws a different shuffle. During play, **Guide** demonstrates a separate example. Once a deal ends the guide can show its own solution. Undo stops at new information and the end of a live deal.

**New run** draws three different shuffles. Pick one of three extra abilities after each of the first two wins. The ability follows its serial number in subsequent deals alongside the usual print. Rank rises by two per stage, capped at 8. A loss ends the run.

**Practice** retains the original eight fixed puzzles, optional inscriptions and full undo. Existing saves marked **First edition** or **Second edition** keep their cards, rules, rewards and targets. A new ranked deal or run uses the third edition. A single deal, a run, a practice puzzle and a legacy run each have their own local save.

See [design and balance tests](DESIGN.md) for the rules, measurements and limitations.

## Running it

Node 22.18 or newer.

| Command | What it does |
| --- | --- |
| `npm ci` | Installs what the build needs |
| `npm run dev` | Serves the game while it is being worked on, without the offline parts |
| `npm test` | Replays the guides at all eight ranks and runs the rule, save and frame tests |
| `node scripts/benchmark.ts` | Compares editions, planners and the effect of reading card text |
| `npm run frame -- check` | Verifies the shared frame is unchanged |
| `npm run build` | Checks the types and builds into `dist/` |
| `npm run preview` | Serves that build, offline parts included |

Anything merged into `main` is tested, built and published at <https://hamorjoshua.github.io/ADJUDICATE/>.

## Maintenance

- `src/cards.ts` defines the abilities. `src/stock.ts` fixes the print run and shuffling algorithm. `src/deals.ts` supplies the original templates and studies.
- `src/planner.ts` makes decisions on visible information. `scripts/rank.ts` generates `src/catalogue.ts` offline. The first edition uses `src/previous.ts` and `src/original.ts`. The second catalogue lives in `src/second.ts`. Both use the archived card text. Keep previous print runs and catalogue indices stable when extending the card pool so old saves replay correctly.
- `src/session.ts` deals cards, offers rewards and validates saves. `src/game.ts` lists and applies legal moves.
- `src/main.ts` handles play, guides, saves and menus. The table and card movement live in `src/view.ts`, `src/pieces.ts`, `src/style.css` and `src/motion.ts`.
- The [shared frame](src/frame/README.md) handles installation, updates, safe areas and offline assets. The game keeps its own saves under `adjudicate:v1:` on the shared origin.

For an offline check, serve the production build, open it online and play one move. Wait for the worker to activate, go offline and reload. Verify the same position, then start a new deal while offline. On iPhone, check the installed app in portrait and landscape, including after reopening an update.
