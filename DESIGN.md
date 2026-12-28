# Adjudicate design notes

## The hearing

Two parties face each other. The next four docket cards are public. Ignore traits both parties share. If no law distinguishes the pair, choose a side and insert one of its unique traits into the code. If the traits are identical, either side can win freely. Each button shows projected Chambers value, or the range across available ranks.

A verdict also gives the losing side standing. Cite or create a color law and the loser’s color enters last if absent. For an emblem, the corresponding emblem enters last. Existing laws keep their place. A free verdict creates neither law. The new law starts with an empty file.

When all applicable laws agree, the highest decides. When they conflict, the bench shows the ranked code, highlighted grounds, pending seals and the next two public pairs. Cite either side. The highest opposing law earns a seal. A law that cannot distinguish this pair waits while another law can receive or exercise a seal. The oldest applicable seal binds the verdict, then clears. A binding hearing creates no new seal. Pleading against a sealed law or repealing it clears that seal.

For example, first rule on Red over Blue. Blue enters second. When a Red Moon faces a Blue Key, citing Blue against Red earns the winner’s Appeal bonus if printed. Red gains dissent. It will bind the next hearing it distinguishes unless an older applicable seal or a challenge intervenes. A winner with Redress gets 10 additional points when dissent decides its case. Appeal pays 9 when a lower law prevails over a higher opposing law.

Keep the winner in Chambers. Record the deciding law and file the loser under that law, oldest first. Free verdicts send the loser to dust. Mandate and Writ ask whether the winner’s own color or emblem decided its case and remains in the code. Bloc asks whether another retained winner shares the same grounds. A free verdict and a card retained by Amnesty have no grounds.

## Paying for an exception

Tap a retained card to compare its own current value with the total left by each action. The difference includes indirect bonuses. Before a plea, take at most one chamber action. Repeal permanently discards a matching card, erases one law and returns its filed losers to the docket. Amnesty may instead keep the oldest in Chambers. Exchange and Priority are alternative chamber actions.

Plead at most once per hearing. Loan a matching winner, or one with Equity, to set aside an applicable law for this case. Resolve any other controlling law. Otherwise choose freely without adding a law. The loan returns with its grounds after two verdicts including the current one. It cannot fund another intervention or contribute value in the meantime. The file stays closed. There may be too few hearings left to recover the loan.

Check the current value of Chambers after every action. Win immediately at target. A shortfall with fewer than two docket cards ends the deal.

## Shuffles, ranks and runs

The live catalogue has 192 entries. Each shuffles one of eight original card sets and assigns printed abilities from a pool of twelve abilities. A local bag draws without replacement. The catalogue is finite and its orders can recur in later cycles. The game saves the deal, starting rank, reward choices and move list. Reloading restores the same game. A fresh attempt draws another order. New saves record edition 2. Unversioned ranked saves resume under the first edition, including reward offers and guide decisions. The original practice puzzles remain separate.

In a three-deal run, each new stage adds two ranks up to rank 8. Offers depend on the draw and previous choice. A reward adds a scoring ability to a card serial for the rest of the run. The same recipient cannot receive both rewards, and no reward duplicates the recipient’s print. The reference line stays legal. A reward can bring victory forward.

## Difficulty and card text

The planner compares a direct verdict with a verdict after one intervention. It checks a second hearing for the four most promising lines and discounts loans that may return. It sees the present hearing, two more pairs, Chambers, loans, dust and files. The decision function receives a new public projection on each move. It has no deck seed, solution or threshold.

To reproduce the 192 shuffles, run `node scripts/rank.ts > candidate.ts` and compare with `src/catalogue.ts`. Fourteen trials of the earlier policy anchor the opening ranks. Eighteen trials of the new planner set the upper targets. Rank 8 takes the highest demonstrated peak. Require strictly increasing targets spanning at least 14 points. Reject the guide if it can still beat Rank 1 with all text stripped. The selected guide must include at least two freely disputed verdicts and one binding dissent. The tests replay winning guides at all 1,536 combinations of shuffle and rank.

Run `node scripts/benchmark.ts` for five other decision seeds per shuffle. All 960 attempts contribute to each rank. **Before** uses the new planner on the previous rules, decks and targets. **Read** uses that planner on the revised game. **Unread** plans on blank cards and replays those decisions with the printed effects still in force. **Plain** also removes the effects from scoring. **Earlier planner** runs the earlier policy on the revised game, with support for the available moves.

| Rank | Before | Read | Unread | Plain | Earlier planner |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 96.0% | 96.5% | 48.1% | 2.5% | 91.5% |
| 2 | 91.4% | 93.3% | 38.6% | 1.1% | 70.7% |
| 3 | 85.8% | 87.6% | 31.6% | 0.7% | 54.2% |
| 4 | 79.6% | 81.3% | 19.1% | 0.0% | 30.8% |
| 5 | 74.2% | 73.1% | 12.8% | 0.0% | 21.0% |
| 6 | 65.9% | 48.4% | 5.6% | 0.0% | 10.2% |
| 7 | 58.2% | 26.5% | 2.1% | 0.0% | 4.2% |
| 8 | 49.3% | 13.3% | 0.5% | 0.0% | 1.4% |

A second check removes random variation in the planner’s scores. It won 85 of 192 previous Rank 8 deals and 26 of 192 revised deals.

## What happened in play

The old guides had 288 open disputes and 84 binding dissents across 192 deals. The new guides have **875 open disputes** in 2,798 verdicts and **417 binding dissents**. Of those seals, 317 forced a result where the laws disagreed and 150 overrode the side favored by the highest law. The guides used 970 pleas and 457 repeals, including 74 with Amnesty.

Across the 960 separate Rank 8 attempts, there were 3,835 open disputes and 1,428 binding dissents in 12,704 verdicts. Of the binding dissents, 1,078 settled a conflict and 540 reversed the highest law. A seal can expire on an uncontested hearing. These counts separate a free choice from a hearing where dissent removes that choice.

The guide selector sees the final scores. The additional trials include wins and losses, use different decision seeds and share the same catalogue and planner family. These are repeated trials on selected decks. They cannot establish human difficulty, predict another bot’s win rate or prove that every winning route needs an ability. Run rewards can lower difficulty.

## Extending the cards

Add a named entry with rules text and a typed effect to the book in `src/cards.ts`. The registry supplies the power names and descriptions. Use a valuation function, a plea or retention permission, or an existing chamber action. A valuation function can inspect the winner, the code, grounds, loans and files. Combining these effects needs no change to the move engine. A genuinely new type of move still needs legality, resolution and controls. Include new cards in a new print run and version its catalogue before shipping it. Keep old seeds and print runs readable for saves.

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
