# The Speaking Oak

## The Year the Ford Went Under

Every deal brings 24 of the 48 beasts to the oak. The rights run from highest to lowest, down the left side on a phone and across the top on a wider screen. The highlighted right decides the call. The number on a face is its printed value. Under a seated beast, its badge and current contribution can change separately.

### Fourth printing · The highest right decides

The first edition read the laws from the top and let the first one that applied decide. Later editions let the player rule for either side and charged a debt for overruling. By the third printing the order of the rights no longer affected who could take a seat. It mattered to the ten Heathkin and three Wardens who score for rank, and to which right a loser waited under. With those bonuses switched off, a player who ordered the rights with care scored no better than one who ordered them at random.

The highest right that only one claimant has now takes the seat. It can’t be overruled, and a new right can’t be granted on that call, so debts are gone. The player grants a right only on an open call. To seat the other beast, the council has to change the rights or the pair first: lend, renounce, Pull rank, or bring in someone else. The cast, talents, pledges and values are the third printing’s.

The board shows what the order will do. The line above each coming pair names the beast the rights would seat, or says the call is open. It updates while a new right is being dragged. Interventions marks the moves that change who can sit.

| Across 192 deals | Third printing | Fourth printing |
| --- | ---: | ---: |
| Calls where a ruling alone can seat either beast | 82% | 37% |
| Same, after one intervention | 99% | 92% |
| Voices gained by planning through both visible pairs instead of one | 9.4 | 11.4 |

The generator’s old tests for open conflicts and debts no longer apply. Each top guide must now grant at least four rights, have at least two calls where both beasts hold a right and rank decides, include at least two grants whose place changes who a visible pair would seat, and use at least three interventions that change who can sit. To reproduce the 192 orders, run `node scripts/season.ts > /tmp/oak-4.json`. The planner wins 6% of Rank 8 deals. A test player that plans through both visible pairs wins about half.

The rule is meant to make the council intervene, and it does. The planner seats a beast that a ruling alone could not have seated on 28% of calls, up from 14%. Its interventions rise only from 8.6 to 9.1 a deal, so more of them go toward the seat. A player who always rules for the most voices and never intervenes wins 10% of Rank 1 deals, down from 30%.

Careful ordering matters less, and that is accepted. It is worth 2–3 voices over always putting a right first or last, most of it from the rank bonuses. Without them the player who plans through both pairs gains 0.6–1.0 voices.

### Third printing · Homes and duties

The rest of this section describes the cast the fourth printing keeps. Its counts, win rates and orders were measured under the third printing’s rules.

A beast’s home sets its pledge and its duty determines which talents it can have. All five duties occur in every home. Each printed talent belongs to one duty. A ribbon in a run can add a second talent from any duty. The 48 print keys, portraits, species and homes stay with their original owners. Sixpence is the pike who collects tolls.

| Duty | Beasts | What can happen |
| --- | ---: | --- |
| Guides | 10 | Change places or send a claimant to fourth for 1 lasting voice, or bring a waiting circle back to the path. |
| Heralds | 9 | Return after one call or waive any claim. The first return earns 3 permanent voices. |
| Wardens | 10 | Put any right on top for 1 lasting voice plus 1 per beast waiting under it, earn 3 for having Wardens first, or count refusals under their home. |
| Stewards | 9 | Name any waiting beast as successor when renouncing a right, or yield to any beast from any circle. |
| Diggers | 10 | Break into a pair from a waiting circle or earn 4 voices for sharing an admission badge. |

A named successor gains the departing beast’s printed number. Yielding passes no voices on, but the new arrival wears the badge of the right it waited under. A beast inherits only once. Inherited voices stay with the recipient even if it later leaves and returns. The badge itself never transfers.

#### Adjustments before dealing

The draft moved 14 beasts between duties, changed 26 talents, 10 occupations and seven numbers, then renamed the pike. The first comparison kept the second printing’s arrival orders and set the target aside. Two orders lacked a possible pledge partner after reassignment. The remaining 190 orders received four planner runs and four random legal-play runs apiece for each cast. The planner averaged 114.72 voices on the second printing and 115.19 on the draft.

With the original pledges, 93% of seated Woodkin and 94% of seated Fenkin fulfilled theirs at the planner’s peak, against 43% of Meadowkin. Woodkin now look for another beast’s actual badge. Fenkin first tried the front of any circle, then any position in a group of at least two. Those tests still paid 89% and 84% of the time. Requiring the front of a group of at least two brought the rate to 59%. The harder Meadowkin pledge now pays 3. Each follow-up used two runs per policy on the same 190 orders.

Six Stewards gained a base voice and Yield gained the badge condition. Four Diggers with Common cause and several Wardens lost base voices. The planner seated 44% of dealt Stewards at some point through its peak, up from 36%. Warden seating fell from 75% to 70%. Because the duty now determines the talent family, the two-voice separation test applies to beasts sharing both a home and a talent.

#### Second balance pass

Printed values ran from 1 to 9, and the planner seated the larger of two different numbers 87% of the time. Values now run from 3 to 7. On the rebuilt deals it seats the larger number 83% of the time when the two differ. Narrower values did not make talents see more use, and neither did letting beasts act twice. Paying voices for each use mostly strengthened Guides. Weak talents need work one at a time.

Always favoring Stewards won 21% of Rank 8 deals against 7% for a planner with no favorite. An inherited gift is now 2 voices instead of 3. On the rebuilt deals favoring Stewards wins 12%, close to Guides at 14%. Stewards are seated a little less often than before, 39% against 45%.

Woodkin met their pledge 76% of the time in good play and 72% at random. They now look only at the beasts seated just before and just after them, and earn 3. That is met 52% of the time in good play and 19% at random. Loans and departures change who sits beside whom, so the generator rejects any deal whose guide fails when a ribbon brings a lender back early.

#### Naming a successor

Removing Name a successor broke fewer winning lines than any other talent, 87 of 383. It cost the Steward’s number and the right, seated only the first beast waiting, and returned 2 voices. The successor can now be any beast waiting under that right and inherits the Steward’s printed number. Yield the seat lost its gift, because with both in place always favoring Stewards won 24% of Rank 8 deals in testing. On the rebuilt deals it wins 14%, level with Woodkin at 14% and Guides at 13%. Removing the talent now breaks 127 of 377 lines. None of the versions tested got these four beasts seated more often by a planner that looks one call ahead.

#### Four weak abilities

A search that saw every card played half the deals with rulings alone, then with one intervention added at a time. Pull rank, which swapped two neighboring rights, added nothing. Change places, Yield and Send to the rear added about 1 voice, against 4 for lending and naming a successor.

Pull rank now puts any right on top and earns 1 lasting voice plus 1 for each beast waiting under it. Yield can seat any waiting beast, which wears the badge of the right it waited under. More targets for Change places and a trip to the very back for Send to the rear made no difference in the search, so both keep their old reach and earn 1 lasting voice. On the rebuilt deals the four add 2.4, 3.2, 1.5 and 2.1 voices.

The planner still wins 5–7% of Rank 8 deals. Always favoring one group wins between 3% and 14%. Ruling for the most voices without ever intervening now wins 31% of Rank 1 deals, down from 50%, because targets rose with the abilities.

#### The new catalogue

Each of the eight stories has 24 distinct casts of 24, with all 48 beasts appearing across each story. Each beast appears in 82–111 deals. Empty burrows includes at least six Stewards. Pledge partners must exist in the cast. The draw cannot guarantee that every pledge can be fulfilled along a particular line of play.

The generator samples 14 baseline and 18 planner runs per candidate. It reserves at least three voices per rank. Each top guide needs a talent to make a move legal, writes at least four rights, encounters two open conflicts and honors at least one debt. Replaying its moves with all talents and pledges removed must fail to reach even Rank 1. Optional story keys such as `O-3` restrict the output.

The set identifier was `oak-3` at rules edition 3. `oak-4` replaced it. Earlier orders, cards, names, symbols, scores, stories and reward choices are retained. The first printing’s partial character records inherit names and occupations from the frozen second printing. Never renumber a published order or reuse an archived duty key for a new duty.

#### What the winning lines show

Run `node scripts/duties.ts` for the following two measurements. Pass `oak-2` to examine the archived printing.

| Home | Pledge while seated | Met on Rank 8 guides | Mean pledge voices per seated beast |
| --- | --- | ---: | ---: |
| Heathkin | Named right ranks first or second | 272/510 | 1.07 |
| Riverkin | Named right exists with at most one waiting | 409/587 | 1.39 |
| Woodkin | The beast seated just before or after wears the named badge | 348/609 | 1.71 |
| Fenkin | Beast with the named trait heads a circle of at least two | 269/449 | 1.20 |
| Meadowkin | At least two wait under the named right | 238/478 | 1.49 |

Of 840 Stewards dealt, 412 sat at some point and 125 remained at victory. Stewards passed on their number 134 times. Wardens held a majority in three winning councils and Diggers in one. These counts describe the 192 reference lines. They cannot rule out alternative strategies.

Where either trait could seat the same opening claimant, force each choice and let the planner play the rest with the same random seed, without a target. Compare peak voices and the sequence of later rulings. Each eligible pair contributes two claimants. The planner may choose different moves even on equal scores.

| Opening duty | Duty scores higher | Equal | Home scores higher | Later winners change |
| --- | ---: | ---: | ---: | ---: |
| Guides | 29 | 1 | 22 | 52/52 |
| Heralds | 16 | 1 | 33 | 49/50 |
| Wardens | 17 | 4 | 20 | 41/41 |
| Stewards | 19 | 14 | 13 | 34/46 |
| Diggers | 26 | 3 | 24 | 48/53 |

With `node scripts/impact.ts`, removing each of the twelve talents broke at least one winning route. Break through broke 140 of 475 individual removals, the smallest share. Common cause broke 417 of 478, the largest. An alternative route might still win.

Run `node scripts/benchmark.ts 5 192` for five further policy seeds per deal, 960 attempts per row.

| Policy | Rank 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Planner | 99.7% | 98.8% | 96.0% | 88.9% | 69.7% | 42.8% | 19.9% | 6.5% |
| Simpler policy | 88.4% | 70.0% | 47.3% | 19.8% | 8.8% | 2.8% | 1.3% | 0.4% |
| Planner ignoring print | 13.2% | 5.1% | 1.8% | 0.4% | 0.2% | 0% | 0% | 0% |

The planner also helped select these deals. Human difficulty and the feel of each duty remain open questions. In a full playtest, compare the Herald-heavy Midnight relay to the Antler gate, and check whether a Steward is worth taking before its replacement is visible.

### Second printing · Archived

Every home has its own reason to back a council. Each beast names a different trait within its home. A pledge adds two voices while the condition holds and the beast is seated. No pledge checks unrevealed cards.

| Home | What earns two voices | Example |
| --- | --- | --- |
| Heathkin | The named right ranks first or second | Crook wants Guards high. His talent adds another three for first place. |
| Riverkin | The named right exists with zero or one waiting | Brindle can empty the circle under Riverkin himself. |
| Woodkin | Another seated beast has the trait | Mother Burr wants a forager. A shared badge earns another four. |
| Fenkin | Someone with the trait waits in any circle | Sedge can rearrange the path to bring one of the Riverkin into a contest. |
| Meadowkin | Two or more beasts wait under the right | Tin Bell counts every refusal under Meadowkin and gains an extra two at the second. |

Each home shares three to five of the twelve talents. No two beasts with the same talent and a shared trait are within one base voice of each other. Sweet William can now speak for anyone. Mallow can give up her seat to name a successor.

The first time a beast with a printed **A short absence** or **Speak for any beast** returns from lending, it brings three more voices for the rest of the deal. A swift return granted by a ribbon by itself earns no bonus. **Name a successor** gives the incoming beast three permanent voices once, even if it later changes seats. Both bonuses follow the individual. The rules for earning them are independent of badges and pledges.

### Building a season

The eight stories each have 24 distinct groups of 24, drawn from the entire pack. A story favors particular homes or duties. Each pledge has potential partners in that group, including at least two possible bearers of a right for a Meadowkin pledge. The draw does not force a copy of every talent. The bag deals tested orders without replacement. Ribbons follow arrival positions across a run.

The original output is frozen in `src/oak-2.json`. The generator draws each candidate by seed, samples 14 baseline and 18 planner attempts, and uses the second-lowest baseline score and highest planner score as endpoints. Rank 1 must ask for at least 47 voices. Every step adds at least three. The top guide must grant four rights, present two open conflicts, honor a debt, need a talent for a legal move and fail at Rank 1 with the same moves on blank cards. Other solutions may exist.

The set identifier `oak-2` is independent of rules edition 3. Preserve the original order indices, targets, stories, guides and reward offers for `oak-1` in `src/oak-1.json` and `src/oak-1-cast.json`. Earlier saves without set identifiers still use their original catalogues.

### Checking the cards

`npm test` replays 1,536 order/rank combinations per printing. It also checks all nine ribbon paths with fixed preceding deals for each new final order, every top guide through the controls, and the projected change in voices for every legal move on those routes.

`node scripts/impact.ts` replays each Rank 8 win with a single card’s talent removed, keeping that card’s pledge. It counts a broken line when a move becomes illegal or the same choices fail to win. This measures reliance on the talent along a specific route. Players may find other ways to win.

| Talent removed | Broken lines in the first printing | Broken lines in the second printing |
| --- | ---: | ---: |
| A short absence | 11/384 (3%) | 153/481 (32%) |
| Speak for any beast | 52/192 (27%) | 186/373 (50%) |
| Name a successor | 74/384 (19%) | 59/196 (30%) |
| Common cause | 358/384 (93%) | 331/388 (85%) |

The printings have different casts and winning lines. A percentage counts appearances of a carrier, so the same winning deal can contribute more than one observation. In the second printing each beast appears in 80–117 deals. In 130 deals at least one talent is absent.

Across 960 additional attempts with `node scripts/benchmark.ts 5`, the planner won 100%, 99.2%, 95.8%, 89.8%, 76.4%, 52.6%, 27.1% and 7.9% from Rank 1 through 8. The simpler policy won 92.2% at Rank 1 and 68.3% at Rank 2. The planner is also used for calibration, so these rates cannot establish human difficulty.

The public-information benchmark now reads the third printing by default. The earlier generated decks are available with `--archive`. Earlier measurements below describe the original catalogues and use the engine’s original vocabulary.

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
