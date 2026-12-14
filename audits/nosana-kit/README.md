# @nosana/kit README check (3.0.1 / 3.0.2)

Free, public docs check of the `@nosana/kit` README (`packages/kit/README.md` in [nosana-ci/nosana-kit](https://github.com/nosana-ci/nosana-kit)).
The GitHub repo is a read-only mirror with issues off, so the fix is published here instead of as a pull request.

- Checked: 2026-12-14, `@nosana/kit` 3.0.1, then re-run on 3.0.2 (released the same morning) with the same results. The README in 3.0.2 and on `main` (45c324f) is byte-for-byte the same.
- Method: every TypeScript block of the README compiled with `tsc --strict` against the published package; the authorization examples also run in Node with a throwaway wallet (local signing only, no network, nothing sent).
- Result: 10 compiler errors in the README examples, 3 examples that throw at runtime. All fixed in the patch below.

## Files

| File | What it is |
| --- | --- |
| [`nosana-kit-readme.patch`](nosana-kit-readme.patch) | Unified diff for `packages/kit/README.md`. `git apply` works on `main` as of 45c324f. |
| [`README.fixed.md`](README.fixed.md) | The full README with the patch applied. |
| [`probe.mjs`](probe.mjs) | Runtime check of the authorization examples (README form vs fixed form). |

## Findings

| # | README section | Problem | Proof |
| --- | --- | --- | --- |
| 1 | Quick start, Logging | `import { LogLevel }` and `LogLevel.DEBUG`, but `LogLevel` is a type only (`'none' \| 'fatal' \| 'error' \| 'warn' \| 'info' \| 'debug' \| 'trace'`). The reference shows a 5-value enum. | Node ESM: `SyntaxError: The requested module '@nosana/kit' does not provide an export named 'LogLevel'`. tsc: TS2693 (x2) |
| 2 | Authorization example | `validate('Hello, Nosana!', signedMessage)`: real signature is `validate(validationString, address, options?)`, sync, returns `boolean`. | Runtime: throws `Invalid signature.` Fixed form `validate(signedMessage, address)` returns `true` (and `false` for another address). |
| 3 | Authorization example | `generateHeaders('POST', '/api/jobs', body)`: real signature is `generateHeaders(message, options?)`. | Runtime: only `"POST"` gets signed; path and body are ignored. |
| 4 | Authorization example | `validateHeaders(requestHeaders)`: real signature is `validateHeaders(headers, address, options?)`, sync. | Runtime: throws `Expected String`. Fixed form returns `true`. |
| 5 | Authorization methods | The signature block (`message, signature, publicKey`, `Promise<boolean>`, `method, path, body`) is from an older API. | Rewritten from the shipped `.d.ts`. |
| 6 | Authorization example | `fetch('https://api.nosana.com/api/jobs', { headers })` suggests these headers authenticate against the Nosana API. `client.api` signs its own requests with its own message. | Example now targets your own service. |
| 7 | API example | `client.api.credits.get()` does not exist (`balance`, `claim`, `request`, `checkEligibility`, `getSpendingHistory`, `getTransactions`, `invitations`). | tsc: TS2339 |
| 8 | API example | `client.api.jobs.list()` with no arguments: `list` posts a job and needs `{ ipfsHash, market }`. The read call is `getAll()`. | tsc: TS2554 |
| 9 | Merkle distributor | `claimStatus.claimed`, `amountUnlocked`, `amountLocked` do not exist. Real fields: `unlockedAmount`, `unlockedAmountClaimed`, `lockedAmount`, `lockedAmountWithdrawn`, `closable` (`number \| bigint`). | tsc: TS2339 (x3) |
| 10 | IPFS | `retrieve(hash: string \| Uint8Array): Promise<any>`; real: `retrieve<T>(hash: string \| number[]): Promise<T>`. `job.ipfsResult` can be `null`. | tsc: TS2345 |
| 11 | Error handling | `ErrorCodes` misses `AUTH_ERROR`; `NosanaError` fields are `readonly`, `details` is `unknown`, `txSignature` is missing. | `.d.ts` |
| 12 | Dependencies | Lists `@solana/kit` 5.0.0, token 0.8.0, system 0.10.0, compute-budget 0.11.0. 3.0.x ships 8.3.0, 0.16.1, 0.14.1, 0.18.1. | `package.json` |

## Before and after

- README as published: 10 compiler errors in real calls (2x TS2693, 4x TS2339, 3x TS2554, 1x TS2345) and 3 runtime failures.
- With the patch: 0 of those. What is left is expected in a README: placeholder strings such as `'job-address'` where the API takes the branded `Address` type, variables the reader brings (`myWallet`, `nodeWallet`), and examples that declare `client` twice for illustration.
- Control: 3 mistakes planted into the fixed README were all caught by the same check.

## Not changed (outside the README)

- `Stake` is `ConvertTypesForDb<StakeAccountArgs>`. In `StakeAccountArgs` the amounts are `number | bigint`, and `number | bigint extends bigint` is false, so they stay `number | bigint` in the type, while at runtime `convertBigIntToNumber` makes them numbers. The README's stake statistics example (`sum + stake.amount`, `Math.max(max, stake.amount)`) therefore fails `tsc --strict` although it works. Building the type from `StakeAccount` (where `amount: bigint`) would give `number`. `Reward` uses the same pattern with `RewardAccountArgs`. That is a change in the kit, so the README example is left as is.

## Reproduce

```bash
npm i @nosana/kit@3.0.2
node probe.mjs
```

---

Checked by [Mursha3 Docs](https://github.com/Mursha3). We compile and run SDK docs the way a new developer meets them.
