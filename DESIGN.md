# The Speaking Oak

## The Year the Ford Went Under

Every deal brings 24 of the 48 beasts to the oak. The bough orders rights from highest to lowest. The number in a red loop is a debt’s place in the queue. The number on a face is its printed value. Under a seated beast, its badge and current contribution can change separately.

The eight rosters each supply 24 orders. We retained 135 of the first 192 candidates and continued in seed order to fill the remaining slots. The last selected seed was 327. The first target is at least 47 and the span to rank 8 is at least 14. A qualifying top guide must grant at least four rights, present two open conflicts and resolve a debt. These describe the stored lines. Different choices can produce different counts.

Each character belongs to exactly four lists. Every list includes every talent. A new ranked deal shuffles which order you see next. It never rerolls a character’s attributes. The same position can belong to different people in consecutive deals. Only a run ribbon follows that position between deals.

The set identifier `oak-1` is independent of rules edition 3. A saved game without a set identifier loads through its original catalogue. The printed orders carry complete top-rank guides. Replay stops at the chosen target, including when a ribbon brings a win forward.

`src/print.test.ts` checks every order at all eight ranks, each top guide against the controls, and all nine reward choices for each final order with a fixed pair of preceding orders. Every top guide includes a choice that depends on a talent. Removing the talents prevents that line from reaching even the first target. This says nothing about whether a different blank-card line could win.

The public-information benchmark now reads these 192 orders by default. Its historical comparison is available with `--archive`. Earlier measurements below describe the original catalogues and use the engine’s original vocabulary.

## Earlier rules and experiments

## The hearing

Two parties face each other. The next four docket cards are public. The code above the parties shows rank, active grounds and the order of pending dissents. Each verdict names a ground. A number on its button shows the resulting total in Chambers. When several ranks are possible, **Write** opens a list of positions and their totals. Tap a card to read it. The light strip below the verdicts shows the next two hearings or the final pair notice.

Ignore shared traits. When no law distinguishes the parties, choose a winner and insert one of its unique traits anywhere in the code. If the traits are identical, make a free ruling. Only the player adds laws.

When the applicable laws all favor one party, you can cite the highest one. If they disagree, you can cite either side’s grounds. In both situations you can also write a fresh distinguishing trait for either party. A binding seal or a plea closes drafting for the hearing.

When you rule against an existing claim, the highest opposing law gains a seal. The oldest applicable seal binds a future ruling, then clears. A dormant seal waits its turn. Binding rulings create no new seal. Pleading against a sealed law or repealing it clears that seal.

Suppose you write Red for a Red Moon against a Blue Key. The entire code now consists of Red. Next a Blue Moon faces a Red Key. Cite Red to keep the Key, or write Blue for the Moon. Writing Blue gives Red a dissent. The next pair distinguished by Red must follow it unless you intervene.

Keep the winner in Chambers. Record its grounds and file the loser under that law in order of defeat. A free ruling sends the loser to dust. A freely retained card has no grounds. Only Registry, Headnote and Bloc change score alone.

## Paying for an exception

Tap a retained card for its value, the cost of each action and the resulting total. Before a plea you may use one chamber or file action. Repeal discards a matching card, erases the law and sends its file to the back of the docket. Amnesty can keep the oldest released card. Exchange swaps corresponding parties across hearings. Priority swaps adjacent laws.

- **Mandate** reopens a matching file. Its losers return to the docket while the winner and law stay put.
- **Writ** moves either party to fourth place on the docket.
- **Appeal** swaps a filed loser with a current party. The departing party takes that exact place in the file.
- **Redress** swaps a winner for the oldest loser in a file. The departing winner goes last in the file and gives up its grounds.

These once-only actions track the individual card. A plea lends a matching winner, or one with Equity, to skip one applicable law for the case. Follow the remaining law or choose freely if none applies. The file stays closed. The loan contributes no value until it returns with its grounds after two verdicts, counting this one. Advocate returns after this verdict. Plead at most once per hearing.

Check the current value of Chambers after every action. Win immediately at target. A shortfall with fewer than two docket cards ends the deal.

## Shuffles, ranks and runs

The live catalogue has 192 entries. Each shuffles one of eight original card sets and assigns printed abilities from a pool of twelve abilities. A local bag draws without replacement. The catalogue is finite and its orders can recur in later cycles. The game saves the deal, starting rank, reward choices and move list. Reloading restores the same game. A fresh attempt draws another order. New ranked saves record edition 3. Earlier saves retain their own catalogue, rules, inscriptions, rewards and guide decisions. Unversioned ranked saves use the first edition. The original practice puzzles remain separate.

In a three-deal run, each new stage adds two ranks up to rank 8. Offers depend on the draw and previous choice. A reward adds an ability to a card serial for the rest of the run. The same recipient cannot receive both rewards, and no reward duplicates the recipient’s print. The reference line stays legal. A reward can bring victory forward.

## Difficulty and card text

The planner compares a direct verdict with a verdict after one intervention. It checks a second hearing for the four most promising lines and discounts loans that may return. It sees the present hearing, two more pairs, Chambers, loans, dust and files. The decision function receives a new public projection on each move. It has no deck seed, solution or threshold.

To regenerate the catalogue run `node scripts/rank.ts > candidate.ts` and compare with `src/catalogue.ts`. The generator uses 14 trials of the earlier policy to anchor the opening and 18 trials of the planner to set the upper targets. Rank 8 takes the demonstrated peak. Targets increase strictly across at least 14 points. Reject a guide if its exact line still wins Rank 1 when all inscriptions are removed. Each selected guide includes at least four written laws, two free conflicts between existing laws and one binding dissent.

Tests replay winning guides for every shuffle at all eight ranks (1,536 combinations). For each of the 192 Rank 8 guides, at least one move becomes illegal if you remove the print from the very same position. This checks a change to legal play separately from the effect on score.

Run `node scripts/benchmark.ts` for five different decision seeds per shuffle, excluded from catalogue generation. Each row includes 960 attempts. **Previous** plays the second edition with its own decks and targets. **Read** uses the new rules and print. **Unread** plans on a blank public position and resolves moves with effects active. If the chosen move is unavailable, it uses the first legal move. This happened 0 times. **Plain** removes the effects entirely. **Earlier policy** plays the third edition with the simpler heuristic.

| Rank | Previous | Read | Unread | Plain | Earlier policy |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 96.5% | 99.4% | 44.0% | 16.6% | 90.6% |
| 2 | 93.3% | 97.5% | 28.1% | 6.7% | 78.9% |
| 3 | 87.6% | 94.3% | 16.3% | 3.1% | 64.1% |
| 4 | 81.3% | 87.7% | 5.8% | 0.7% | 44.5% |
| 5 | 73.1% | 78.9% | 3.0% | 0.6% | 33.1% |
| 6 | 48.4% | 53.8% | 1.1% | 0.2% | 17.5% |
| 7 | 26.5% | 27.9% | 0.1% | 0.0% | 7.6% |
| 8 | 13.3% | 6.8% | 0.0% | 0.0% | 2.2% |

With decision noise removed, the planner won 26 of 192 previous Rank 8 deals and 38 of 192 current deals. This check shows how sensitive the result is to the way the planner chooses between moves.

## What happened in play

Across 192 Rank 8 guides, players wrote **1,468 of 3,026 verdicts (48.5%)**, up from 536 of 2,798 (19.2%). Only one winner was legal immediately before 703 rulings (23.2%), down from 1,168 (41.7%). These counts include the effects of any prior intervention.

There were 573 open conflicts between existing laws, down from 875. Players wrote against an existing law 599 times. Of these, 175 were already open conflicts. The other 424 gave the player a way to overrule one-sided precedent. This makes 997 distinct verdicts with an open conflict or an actual counterruling. Binding dissents fell from 417 to 412, of which 263 settled competing claims and 143 reversed the highest law.

The guides called 230 Appeals, reopened 376 files by Mandate, delayed 249 parties and traded 92 winners. They used 589 pleas and 319 repeals including 58 with Amnesty. In the separate 960 trials the planner wrote 7,091 of 13,432 verdicts. One side was forced 2,623 times. There were 2,214 open conflicts between existing laws and 1,481 binding seals.

The selector sees completed games. The benchmark includes wins and losses on the same selected catalogue, using other decision seeds within the same family of planners. Human players, independent bots and players with run rewards may perform differently. The test of a particular route leaves open the possibility of other winning lines.

## Extending the cards

Add a named entry with rules text and a typed effect to the book in `src/cards.ts`. The registry supplies the power names and descriptions. Use a valuation function, a plea or retention permission, a loan term, a file substitution or an existing chamber action. A valuation function can inspect the winner, the code, grounds, loans and files. Combining these effects needs no change to the move engine. A genuinely new type of move still needs legality, resolution and controls. Include new cards in a new print run and version its catalogue before shipping it. Keep old seeds and print runs readable for saves.

## Appendix · Original practice rules

The rest of this document describes the eight fixed studies and the original saved run only. The old printed targets and blank guides belong to that mode.

### The code

Start with 24 cards in order. Show the current pair and the next two pairs. Read the laws from highest to lowest. Ignore traits held by both sides or by neither. The first remaining trait decides. If no law applies, choose either side and rank a trait unique to the winner anywhere in the code. If their traits are identical, choose freely.

Keep the winner in chambers. File the loser under the deciding law, oldest first. A free verdict sends the loser to dust. Count the current value of chambers after each move, including changes made before a verdict. Win immediately on reaching the target. With fewer than two docket cards and a shortfall, lose.

### Challenges

Before ruling, take up to one chamber action. A repeal discards a retained party bearing the law’s trait. Remove that law and return its filed losers to the bottom of the docket in filing order. Re-evaluate the case. A later enactment of the same trait opens an empty file.

After the chamber action window, you may plead once. Send a retained party with the deciding trait to the back of the docket. Skip that law for this hearing and apply the next one. If none applies, choose freely without enacting a law.

With no challenges, the first three hearings in Deal 01 score 8 + 1 + 7 under Red or 8 + 9 + 3 under Moon. Keeping the Gold Moon 3 gives you a cheap repeal later. In the guided seventh hearing, discarding that 3 releases the first three losers and lets Green decide.

### Inscriptions

**Precedent** enables Priority, Registry and Headnote. Priority swaps adjacent laws. Registry adds one per loser filed under the retained card’s color. Headnote adds three while its emblem ranks first.

**Appeals** enables Exchange, Equity and Amnesty. Exchange swaps one member of this pair with the same side of the next pair. Equity can pay for any plea. Amnesty lets a repeal retain the oldest released loser. Exchange and Priority use the chamber action. Their once-per-card marks survive a return to the docket.

In a run, choose Registry, Amnesty or Priority after Deal 01. Trading after Deal 02 pairs Equity and Headnote. Try putting Leaf at the top to reward Red Leaf 8 while you hold an inexpensive party that can plead against it.

### What to test next

The no-challenges test enumerates every verdict and insertion rank on blank cards. Only the first deal can be won this way. Check whether a player can anticipate the first necessary intervention before the valuable loser is filed.

### Deal catalogue

Each guide is a replayable winning line. The search that supplied it knew the deck order. The guide scores are lower bounds on possible best scores. Human difficulty is unmeasured.

| Deal | Target | Blank guide |
| --- | ---: | ---: |
| 01 | 56 | 57 |
| 02 | 81 | 84 |
| 03 | 75 | 82 |
| 04 | 85 | 85 |
| 05 | 62 | 64 |
| 06 | 84 | 84 |
| 07 | 89 | 89 |
| 08 | 92 | 96 |

The test suite replays each deck blank and with every three-of-six selection. It also checks all nine paths through the reward choices, saved moves and 300 seeded games with inscriptions. Before changing a deck, update its guide and the score assertion together. Card IDs in the code start at zero. Printed serials start at 01.
