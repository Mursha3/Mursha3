### Docs that compile: documentation fixes for Solana developer tools

We check SDK documentation the way a new user meets it: every code example in your README goes through `tsc --strict` against the version people actually install. Where the docs and the code disagree, you get a PR that fixes it, with the command and its output in the description.

Small team, supported by AI. Docs first: we touch SDK code only when an example cannot compile without it, and then only types. This is not a security audit.

#### Recent work

| Project | PR | What was wrong | Status |
|---|---|---|---|
| Pyth Network (`@pythnetwork/pyth-solana-receiver`) | [pyth-crosschain#4114](https://github.com/pyth-network/pyth-crosschain/pull/4114) | Both README examples passed one base64 string where 0.17.0 takes `string[]`, so they threw `Invalid accumulator message` at runtime. **4 type errors → 0**; fixed form builds the instructions (nothing signed or sent). Missing type import and a link to a deprecated client fixed. | ![state](https://img.shields.io/github/pulls/detail/state/pyth-network/pyth-crosschain/4114) |
| Meteora DLMM (`@meteora-ag/dlmm`) | [dlmm-sdk#335](https://github.com/MeteoraAg/dlmm-sdk/issues/335) (issue with a patch; the repo takes PRs from collaborators only) | README checked against 1.9.14. Two examples threw at runtime: `removeLiquidity` passed `liquiditiesBpsToRemove` while the SDK reads `bps`, and `closePosition` got a `PublicKey` instead of an `LbPosition`. Both fixes built real transactions on mainnet (nothing signed or sent); 7 return types in the methods table corrected. | ![state](https://img.shields.io/github/issues/detail/state/MeteoraAg/dlmm-sdk/335) |
| Codama (`codama`, `@codama/visitors`) | [codama#1309](https://github.com/codama-idl/codama/pull/1309) | All 18 package READMEs (235 code blocks) checked against 2.0.0-rc.1. Two examples failed: one imported `numberTypeNode`, which 2.0 no longer exports, and one passed an instruction-level visitor to `codama.update`, which throws at runtime. Both fixed and run in Node. | ![state](https://img.shields.io/github/pulls/detail/state/codama-idl/codama/1309) |
| Streamflow (`@streamflow/stream`) | [js-sdk#379](https://github.com/streamflow-finance/js-sdk/pull/379) | README still described the pre-v10 API. Code blocks checked against 13.5.0: **27 type errors → 0**. Oracle endpoint path corrected. | ![state](https://img.shields.io/github/pulls/detail/state/streamflow-finance/js-sdk/379) |
| Helius (`helius-sdk`) | [helius-sdk#430](https://github.com/helius-labs/helius-sdk/pull/430) | All 95 files in `examples/` compiled against the SDK: **4 failed → 0**. Staking helpers returned `serializedTx` as a plain `string`, so it could not go into `simulateTransaction`; type-only fix plus a missing required `page`. | ![state](https://img.shields.io/github/pulls/detail/state/helius-labs/helius-sdk/430) |
| Raydium (`raydium-sdk-v2`) | [raydium-sdk-V2#241](https://github.com/raydium-io/raydium-sdk-V2/pull/241) | README imported from the old V1 package, so the first example did not run. **4 type errors → 0** on 0.2.88-alpha; stale source links fixed. | ![state](https://img.shields.io/github/pulls/detail/state/raydium-io/raydium-sdk-V2/241) |
| Marinade (`marinade-ts-sdk`) | [marinade-ts-sdk#119](https://github.com/marinade-finance/marinade-ts-sdk/pull/119) | README examples checked against 6.1.0: **8 type errors → 0**. `provider.send` no longer exists in Anchor, `wallet.pubKey`, and two undefined variables in the Marinade Native examples. | ![state](https://img.shields.io/github/pulls/detail/state/marinade-finance/marinade-ts-sdk/119) |
| Triton One, Yellowstone gRPC (`@triton-one/yellowstone-grpc`) | [yellowstone-grpc#964](https://github.com/rpcpool/yellowstone-grpc/pull/964) | The TypeScript example no longer built against client 10.1.0: **7 type errors → 0** with its own tsconfig. Its `--autoreconnect` flag called `subscribe()`, which never reconnects; it now uses `subscribeWithReconnect()`, and the README section shows the same. | ![state](https://img.shields.io/github/pulls/detail/state/rpcpool/yellowstone-grpc/964) |
| Switchboard (`@switchboard-xyz/on-demand`) | [switchboard-sdk#24](https://github.com/switchboard-xyz/switchboard-sdk/pull/24) | The Surge streaming example in the README (also the npm README for 3.10.6) imported a class the package doesn't export and listened for events Surge never emits, so copied code subscribed but never got a price. All 7 code blocks now compile against 3.10.6; event names verified in the shipped code. | ![state](https://img.shields.io/github/pulls/detail/state/switchboard-xyz/switchboard-sdk/24) |
| Orca (`@orca-so/whirlpools`) | [whirlpools#1450](https://github.com/orca-so/whirlpools/pull/1450) | The install command in the TS SDK README failed (`ERESOLVE`: 8.0.1 needs `@solana/kit` v5, the README said v2). All 9 code blocks checked against 8.0.1: **8 type errors → 0**. Wrong devUSDC mint address corrected after checking the pool on devnet. | ![state](https://img.shields.io/github/pulls/detail/state/orca-so/whirlpools/1450) |
| Solana Foundation, Mosaic | [mosaic#152](https://github.com/solana-foundation/mosaic/pull/152) | SDK example passed the options object into the `freezeAuthority` slot. CLI reference was missing pause control, `token-acl freeze`, `--acl-mode` and the `--raw-tx` flags. | ![state](https://img.shields.io/github/pulls/detail/state/solana-foundation/mosaic/152) |
| Anza, kit-plugins | [kit-plugins#558](https://github.com/anza-xyz/kit-plugins/pull/558) | SSR example in the wallet plugin README did not type-check (plugin order). All 6 READMEs checked; this was the only real error. | ![state](https://img.shields.io/github/pulls/detail/state/anza-xyz/kit-plugins/558) |
| Whisk | [whisk#202](https://github.com/usewhisk/whisk/pull/202) | README out of sync with the code (closes #169). | ![state](https://img.shields.io/github/pulls/detail/state/usewhisk/whisk/202) |
| gill | [gill#360](https://github.com/gillsdk/gill/pull/360) | Missing explanation of Web Crypto types when `tsconfig` `lib` omits DOM. | ![state](https://img.shields.io/github/pulls/detail/state/gillsdk/gill/360) |

#### Working together

| Package | What you get | Price |
|---|---|---|
| **Docs Review** | A prioritised list of errors and gaps (file, line, suggested fix), pass/fail for every code example on your SDK version, and 3 of the fixes as PRs. 5 working days. | **150 USDC, paid after delivery** |
| Quickstart + API reference | A quickstart that runs from an empty folder, plus reference entries with tested examples, as PRs in your repo. | from 400 USDC |
| Docs maintenance | Docs and changelog updated within 3 working days of each release. | from 300 USDC / month |

Payment in USDC on Solana, by a Solana Pay invoice.

**Contact:** [open an issue in this repo](https://github.com/Mursha3/Mursha3/issues/new?title=Docs%20review%20request&body=Repo%3A%20%0ASDK%20version%3A%20%0AWhat%20worries%20you%20most%20in%20the%20docs%3A%20) with your repo and SDK version.
