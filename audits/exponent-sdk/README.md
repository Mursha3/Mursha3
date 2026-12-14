# @exponent-labs/exponent-sdk docs check (0.9.35)

Free, public docs check of the TypeScript pages on [docs.exponent.finance](https://docs.exponent.finance).
The docs source and the TypeScript SDK source are not in a public repo, so the fixes are published here instead of as a pull request.

- Checked: 2026-12-14, `@exponent-labs/exponent-sdk` 0.9.35 (current on npm), all 311 pages listed in the docs' `llms.txt`.
- Method: 282 TypeScript blocks extracted and compiled with `tsc --strict` against 0.9.35. Every real error was then reproduced in Node by building the instruction with the SDK and reading the encoded bytes. This ran offline with random keys: nothing was signed or sent. The only network call was one read of the Clock sysvar on mainnet-beta, to test the `getClock()` replacement.
- Result: two kinds of "buy" example build **sell** orders (CLMM `swapDirection`, order book `offerType`). Of the 24 raw instruction examples below, 22 throw and 2 build the opposite side. The install command on 6 pages makes every `connection` handed to the SDK fail type checking.

## Files

| File | What it is |
| --- | --- |
| [`docs-fixes.md`](docs-fixes.md) | Corrected blocks for every affected page, with page links and the Args table rows to change. |
| [`verify/check.mjs`](verify/check.mjs) | Offline script that prints the bytes behind findings 2 to 11 (`npm install && node check.mjs`). |
| [`verify/expected-output.txt`](verify/expected-output.txt) | Its output on 2026-12-14. |
| [`verify/package.json`](verify/package.json) | Pins `@exponent-labs/exponent-sdk` 0.9.35 and `@solana/web3.js` 1.98.4. |

## Findings

| # | Where | Problem | Proof |
| --- | --- | --- | --- |
| 1 | Install command on [guides/quickstart](https://docs.exponent.finance/developers/guides/quickstart) and 5 overview pages | The command names `@solana/web3.js` without a version. npm then puts 1.95.8 at the top level (16 Exponent helper packages pin it exactly), while `exponent-sdk` and `exponent-types` pin 1.98.4. Every `connection` the reader passes to the SDK then fails type checking. The plain `npm install @exponent-labs/exponent-sdk` and the strategy vault pages (which pin `@1.98.4`) are fine. | npm 11.21.3: top-level 1.95.8 for all three command variants. tsc: TS2345, "Types have separate declarations of a private property 'getCancellationPromise'", 59 errors in 43 blocks. With `@solana/web3.js@1.98.4`: 0. |
| 2 | CLMM [raw-buy-pt-exact-out](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-buy-pt-exact-out), raw-trade-pt-exact-out, raw-trade-pt, raw-sell-pt-exact-out | `swapDirection: { buyPt: {} }`. `SwapDirection` is a numeric enum (`PtToSy = 0`, `SyToPt = 1`). The object encodes as 0, so the "buy PT" examples build a **sell PT** trade. The Args tables say the same ("Set to `{ buyPt: {} }` to buy PT"). | Instruction bytes are identical to `SwapDirection.PtToSy` and differ from `SyToPt` only in the direction byte. tsc: TS2322. |
| 3 | Order book [raw-market-offer](https://docs.exponent.finance/developer-orderbook/raw-instructions/raw-market-offer), raw-wrapper-market-offer | `offerType: { buyYt: {} }` encodes as 0, which is `OfferType.SellYt`. The "buy YT" market order is a sell. | Bytes identical to `OfferType.SellYt`. tsc: TS2322. |
| 4 | Order book [raw-post-offer](https://docs.exponent.finance/developer-orderbook/raw-instructions/raw-post-offer), raw-wrapper-post-offer | `options: { fillOrKill: [false] }` is not the codec's shape. | Node: `SolanaError: Invalid discriminated union variant. Expected one of [FillOrKill], got undefined.` tsc: TS2353. |
| 5 | Same two pages | `offerIdx` is left out. It is typed `number \| null` and required; leaving it out sends `Some(0)`. The SDK's own `Orderbook` class sends `null` by default, and its JSDoc says the index "must be unique per trader when provided". | Bytes end `0100000000` instead of `00`. tsc: TS2345. |
| 6 | [raw-wrapper-market-offer](https://docs.exponent.finance/developer-orderbook/raw-instructions/raw-wrapper-market-offer) | `redeemSyOrDepositYtAccountsUntil`. The IDL and the SDK spell it `redeemSyOrDepsoitYtAccountsUntil`, so the correctly spelled field is ignored and 0 is always sent. | Value 5: last byte `00` with the docs spelling, `05` with the IDL spelling. tsc: TS2561. |
| 7 | All 20 CLMM raw instruction pages | Accounts and args are passed as one object. The SDK signature is `(accounts, args, programId?)`. | Node: all 20 throw `TypeError: Cannot read properties of undefined (reading '<first arg>')`. tsc: TS2554. |
| 8 | [raw-add-liquidity](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-add-liquidity), raw-deposit-liquidity, raw-wrapper-provide-liquidity, -base, -classic | The required account `instructionsSysvar` is missing. | Compiling the transaction throws `TypeError: Cannot read properties of undefined (reading 'toString')`. tsc: TS2345. |
| 9 | raw-add-liquidity | `lowerTickKeyOptional` and `upperTickKeyOptional` are left out; the Args table calls them "u32 (optional)". They are required `number \| null`. Leaving them out sends `Some(0)`, a tick key override of 0, instead of `None`. | Instruction data 27 bytes instead of 19. |
| 10 | [raw-wrapper-sell-yt](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-wrapper-sell-yt) | The required `withdrawYtAccountsUntil` (u8) is missing from the block and the Args table, so 0 is sent. | Bytes end `0300` instead of `0303`. tsc: TS2345. |
| 11 | Order book [sdk-quickstart](https://docs.exponent.finance/developer-orderbook/sdk-quickstart) (2 blocks and a tip), [get-quote](https://docs.exponent.finance/developer-orderbook/typescript/read-functions/get-quote) (2 blocks) | `connection.getClock()` does not exist on `Connection` in `@solana/web3.js` 1.x. | `typeof connection.getClock` is `undefined`. tsc: TS2551. |

## Before and after

- Raw instruction examples (24 blocks): as published, 22 throw (20 CLMM with `TypeError`, 2 order book with `SolanaError`) and 2 build the opposite side. With the fixes, all 24 build the instruction and compile into a transaction.
- `tsc --strict`: the 28 corrected blocks in `docs-fixes.md` compile with no errors other than names the page defines in an earlier step (`connection`, `wallet`, account addresses).
- Install: with `@solana/web3.js@1.98.4` in the command, 0 of the 59 type clashes remain across the same 43 blocks.
- `getClock()`: the Clock sysvar read used in the fix returned the on-chain time within 1 second of local time.

## Suggestions for the SDK

These are outside the docs, but they would stop the same mistakes from coming back:

- Declare `@solana/web3.js` as a peer dependency, or one shared range, across `exponent-sdk` and the helper packages. Then a reader's own install cannot split the types.
- Fix the `redeemSyOrDepsoitYtAccountsUntil` spelling in the IDL, or accept both spellings in the builder.
- The raw builders encode a missing field or an unknown enum object as 0. A check that throws on a missing required arg or account would have caught findings 2, 3, 5, 6, 9 and 10.

## Limits

- Nothing was sent to a live cluster. The on-chain effect of `offerIdx = Some(0)` and of a tick key override of 0 comes from the SDK types and JSDoc, not from a run.
- `withdrawYtAccountsUntil: 3` in the fixed wrapper-sell-yt block mirrors `redeemSyAccountsUntil`. Please set the right value for the example.

---

Checked by [Mursha3 Docs](https://github.com/Mursha3). We compile and run SDK docs the way a new developer meets them.
