# Adjudicate design notes

## The hearing

Two parties face each other. The next four docket cards are public. Ignore traits both parties share. If no law distinguishes the pair, choose a side and insert one of its unique traits into the code. If the traits are identical, either side can win freely. Each button shows projected Chambers value, or the range across available ranks.

When all applicable laws agree, the highest one decides. When opposing laws apply, cite a law on either side. If the dissent seal is vacant the highest opposing law takes it. The next time that law distinguishes two parties it decides the case and the seal clears. Intervening disputes cannot displace it. A plea against that law or its repeal also clears the seal.

For example, suppose Red ranks above Key. Red Moon faces Blue Key. Choose Red and Key receives the seal. In a later case between Red Leaf and Blue Key, the lower-ranked Key now binds. Red still outranks it in the written code.

Keep the winner in Chambers. Record the deciding law and file the loser under that law, oldest first. Free verdicts send the loser to dust. Mandate and Writ ask whether the winner’s own color or emblem decided its case and remains in the code. Bloc asks whether another retained winner shares the same grounds. A free verdict and a card retained by Amnesty have no grounds.

## Paying for an exception

Tap a retained card to compare its own current value with the total left by each action. The difference includes indirect bonuses. Before a plea, take at most one chamber action. Repeal permanently discards a matching card, erases one law and returns its filed losers to the docket. Amnesty may instead keep the oldest in Chambers. Exchange and Priority are alternative chamber actions.

Plead at most once per hearing. Loan a matching winner, or one with Equity, to set aside an applicable law for this case. Resolve any other controlling law. Otherwise choose freely without adding a law. The loan returns with its grounds after two verdicts including the current one. It cannot fund another intervention or contribute value in the meantime. The file stays closed. There may be too few hearings left to recover the loan.

Check the current value of Chambers after every action. Win immediately at target. A shortfall with fewer than two docket cards ends the deal.

## Shuffles, ranks and runs

The live catalogue has 192 entries. Each shuffles one of eight original card sets and assigns printed abilities from a ten-ability edition. A local bag draws without replacement. The catalogue is finite and its orders can recur in later cycles. The game saves the deal, starting rank, reward choices and move list. Reloading restores the same game. A fresh attempt draws another order.

In a three-deal run, each new stage adds two ranks up to rank 8. Offers depend on the draw and previous choice. A reward adds a scoring ability to a card serial for the rest of the run. The same recipient cannot receive both rewards, and no reward duplicates the recipient’s print. The reference line stays legal. A reward can bring victory forward.

## What the bot can establish

The planner measures immediate changes in Chambers and estimates the next winners by face value. It sees the current hearing, the two public pairs, Chambers, loans, dust and the files.

To regenerate the bank run `node scripts/rank.ts > candidate.ts` outside the app and compare with `src/catalogue.ts`. For each seed the script samples 30 trials with different decision seeds, ranks their peak scores and sets targets near the 8th through 78th percentiles in ten-point steps. Each target must exceed the last and the total span must be at least eight points. Reject a deal if the hardest threshold exceeds the best demonstrated score or if the best line can still beat the lowest threshold without text. The test suite replays a legal winning guide at all 1,536 shuffle and rank combinations.

Run `node scripts/benchmark.ts` for ten other decision seeds per shuffle. Each of the 1,920 trials contributes to all eight thresholds. **Read** uses the legal moves and values on the printed cards. **Unread** replays decisions planned on plain faces, with the real card text still resolving. **Plain** disables abilities for both planning and scoring. Targets stay fixed throughout.

| Rank | Read | Unread | Plain |
| ---: | ---: | ---: | ---: |
| 1 | 93.5% | 67.9% | 12.2% |
| 2 | 81.4% | 54.7% | 7.5% |
| 3 | 69.5% | 46% | 5.3% |
| 4 | 57.3% | 37.4% | 2.8% |
| 5 | 45.9% | 30.8% | 1.9% |
| 6 | 35.2% | 25.1% | 1.1% |
| 7 | 26.5% | 20.2% | 0.4% |
| 8 | 19.7% | 15.1% | 0.1% |

In the 192 rank 8 guides, 288 verdicts let the player choose between opposing laws and 84 enforced dissent. There were 602 pleas and 158 repeals, including 45 that kept the oldest loser. The original eight guides used 3 pleas and 32 repeals. A seal can be challenged or remain unused when no matching dispute follows.

The guide selector sees the complete trial results. The benchmark uses the same shuffles and planner family with different decision seeds. Filtering explicitly favors guides that rely on text. These comparisons measure this policy on this bank. They cannot establish human difficulty, prove that every winning route requires an ability or predict results for another bot. A run with extra abilities can be easier.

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
