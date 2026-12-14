# @upshiftfinance/sdk docs check (1.7.0)

Free, public docs check of the `@upshiftfinance/sdk` README and the SDK pages on [docs.upshift.finance](https://docs.upshift.finance/sdk).
The SDK repo (`upshift-protocol/upshift-sdk`) is not public, so the fix is published here instead of as a pull request.

- Checked: 2026-12-14, `@upshiftfinance/sdk` 1.7.0 (current on npm), the README shipped in that package, and the live pages [`/sdk/quick-start`](https://docs.upshift.finance/sdk/quick-start) and [`/sdk/solana-actions`](https://docs.upshift.finance/sdk/solana-actions).
- Method: every TypeScript block compiled with `tsc --strict` against 1.7.0; every method in the README tables compared with the shipped `.d.ts`; the error-class import and the Solana setup run in Node. Nothing was signed or sent, and no Upshift API was called.
- Result: the Solana setup in the README and in 5 docs blocks does not parse; the Quick Start page imports error classes that 1.7.0 no longer exports; 7 method signatures in the README tables do not match the SDK.

## Files

| File | What it is |
| --- | --- |
| [`README.patch`](README.patch) | Unified diff for the package README (as shipped in 1.7.0). |
| [`README.fixed.md`](README.fixed.md) | The full README with the patch applied. |
| [`docs-fixes.md`](docs-fixes.md) | Corrected blocks for the two docs pages, each compiled against 1.7.0. |

## Findings

| # | Where | Problem | Proof |
| --- | --- | --- | --- |
| 1 | README Quick Start; docs Quick Start; Solana Actions (setup, custom RPC, `SolanaVaultDeposit` and `SolanaVaultWithdraw` components) | The Solana RPC is set as `-1: 'https://…'` inside `providers`. `-1` is not a valid property name in an object literal, so the block does not parse. This is the first code a Solana integrator copies. | Node: `SyntaxError: Unexpected token '-'`. tsc: TS1136. Your own starter (`upshift-protocol/upshift-starter`) uses `solana: { rpcUrl, network }` and notes that `providers[-1]` is the legacy route. |
| 2 | docs Quick Start, error handling | `import { AugustValidationError, AugustTimeoutError, AugustSDKError }`. These were renamed to `Upshift*` (changelog 38a2d2a, "rename all `August*` exports to `Upshift*`"). The README already uses the new names. | Node ESM: `SyntaxError: The requested module '@upshiftfinance/sdk' does not provide an export named 'AugustSDKError'`. tsc: TS2724, TS2614 |
| 3 | README, Points | `registerUserForPoints({ wallet, referral? })`. Real: `registerUserForPoints(userAddress, referrerAddress, chainId, signature, nonce, expiry)`. | `.d.ts` |
| 4 | README, Sub-Accounts | `getSubaccountLoans(address)`. Real: `getSubaccountLoans(subaccountAddress, side, active)`, `side` is `'BOTH' \| 'LENDER' \| 'BORROWER'`. | `.d.ts` |
| 5 | README, EVM adapter | `vaultRedeem(signer, options)`. Real: `sdk.evm.vaultRedeem(options)`. | `.d.ts` |
| 6 | README, Solana adapter | `fetchUserShareBalance(publicKey, vault)` and `fetchUserShareBalanceRaw(publicKey, vault)`. The second argument is the share mint (`shareMint`), not the vault. Passing a vault address reads the wrong account. | `.d.ts` |
| 7 | README, Stellar adapter | `getUserPosition(options)` and `convertToShares(options)`. Real: `getUserPosition(vaultAddress, walletAddress)`, `convertToShares(vaultAddress, rawAmount)`. | `.d.ts` |
| 8 | README, Support | "GitHub Issues" links to `github.com/upshift-protocol/upshift-sdk/issues`, which returns 404 for the public. | HTTP 404 |
| 9 | Solana Actions, `getVault` | `sdk.getVault({ vault: '<base58>', chainId: -1 })`. `vault` is typed `IAddress` (`0x${string}`), so a real Solana address fails `tsc --strict`. The starter casts `as IAddress`. | tsc: TS2322 |
| 10 | Solana Actions, `getToken()` | Prints `token.supply`, which the return type does not have; the result can also be `null`. | tsc: TS2339, TS18047 |

## Before and after

- README Quick Start as shipped: does not parse. With the patch: 0 errors under `tsc --strict`, and in Node the SDK builds its Solana connection to the configured RPC (run locally with analytics turned off).
- README tables: all 74 listed methods exist. After the patch every written-out signature matches the `.d.ts` (the `getVaultState(...)` rows stay abbreviated).
- Docs: the corrected blocks in `docs-fixes.md` compile with 0 errors.

## Not changed

- The README's Solana adapter table lists reads only. `sdk.solana.vaultDeposit` and `vaultRedeem` are documented only on the docs site; `sdk.solana.vaultRequestRedeem` and `vaultCancelRedeemRequest` exist in 1.7.0 but appear in neither.
- Finding 9 is a type in the SDK. The docs fix is the cast your starter already uses; a wider `vault` type would remove the need for it.

---

Checked by [Mursha3 Docs](https://github.com/Mursha3). We compile and run SDK docs the way a new developer meets them.
