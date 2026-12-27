# Adjudicate design notes

## The code

Start with 24 cards in order. Show the current pair and the next two pairs. Read the laws from highest to lowest. Ignore traits held by both sides or by neither. The first remaining trait decides. If no law applies, choose either side and rank a trait unique to the winner anywhere in the code. If their traits are identical, choose freely.

Keep the winner in chambers. File the loser under the deciding law, oldest first. A free verdict sends the loser to dust. Count the current value of chambers after each move, including changes made before a verdict. Win immediately on reaching the target. With fewer than two docket cards and a shortfall, lose.

## Challenges

Before ruling, take up to one chamber action. A repeal discards a retained party bearing the law’s trait. Remove that law and return its filed losers to the bottom of the docket in filing order. Re-evaluate the case. A later enactment of the same trait opens an empty file.

After the chamber action window, you may plead once. Send a retained party with the deciding trait to the back of the docket. Skip that law for this hearing and apply the next one. If none applies, choose freely without enacting a law.

With no challenges, the first three hearings in Deal 01 score 8 + 1 + 7 under Red or 8 + 9 + 3 under Moon. Keeping the Gold Moon 3 gives you a cheap repeal later. In the guided seventh hearing, discarding that 3 releases the first three losers and lets Green decide.

## Inscriptions

**Precedent** enables Priority, Registry and Headnote. Priority swaps adjacent laws. Registry adds one per loser filed under the retained card’s color. Headnote adds three while its emblem ranks first.

**Appeals** enables Exchange, Equity and Amnesty. Exchange swaps one member of this pair with the same side of the next pair. Equity can pay for any plea. Amnesty lets a repeal retain the oldest released loser. Exchange and Priority use the chamber action. Their once-per-card marks survive a return to the docket.

In a run, choose Registry, Amnesty or Priority after Deal 01. Trading after Deal 02 pairs Equity and Headnote. Try putting Leaf at the top to reward Red Leaf 8 while you hold an inexpensive party that can plead against it.

## What to test next

The no-challenges test enumerates every verdict and insertion rank on blank cards. Only the first deal can be won this way. Check whether a player can anticipate the first necessary intervention before the valuable loser is filed.

## Deal catalogue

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
