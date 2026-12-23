<img src="brand/banner.png" width="100%" alt="Mursha Docs. Code examples in your docs, checked against the version people install. On the right, a merged fix to the Codama README.">

**We find the code examples in your docs that no longer work, and send the fix as a pull request.**

Every example goes through `tsc --strict` against the version of your SDK that people install today. We run the important ones and follow your quickstart from an empty folder, the way a new user does. Each fix comes with the command we ran and its output.

### Results

| Project | What was broken | Where it stands |
|---|---|---|
| **Codama** | Two README examples failed on 2.0, found by checking all 235 code blocks in 18 packages | **Merged:** [codama#1309](https://github.com/codama-idl/codama/pull/1309) |
| **Vapi** | 24 TypeScript and Python examples failed, or sent the request to an `undefined` id, with version 3.0.0 of the server SDKs | **Merged:** [docs#1576](https://github.com/VapiAI/docs/pull/1576) |
| **Helius** | 4 of the 95 example files in the Solana SDK did not compile, 3 of them for staking | **Merged:** [helius-sdk#430](https://github.com/helius-labs/helius-sdk/pull/430) |
| **Novu** | Examples on ten docs pages described an older API, and the React Native ones crashed or showed nothing | **Merged** by the Novu team with our commits: [novu#13824](https://github.com/novuhq/novu/pull/13824) |
| **Dub** | 16 Python examples failed, and 5 Node.js examples raised an error or sent the wrong request, for example link analytics without the link filter | **Merged:** [docs#593](https://github.com/dubinc/docs/pull/593) |
| **Unkey** | The example that deletes all keys of a user threw an error, so no key was deleted | **Fixed** by the Unkey team on the [live page](https://www.unkey.com/docs/api-management/keys/enable-disable-delete) |
| **LangWatch** | The docs promised automatic input and output capture, but the SDK did not do it | **Fixed** by the LangWatch team in the SDK and the docs: [langwatch#10625](https://github.com/langwatch/langwatch/pull/10625) |
| **AssemblyAI** | The setting that picks the US or EU region for streaming was ignored, so the SDK connected to the default host without an error | **Fixed** by the AssemblyAI team within a day: [assemblyai-node-sdk#263](https://github.com/AssemblyAI/assemblyai-node-sdk/pull/263) |
| **Exponent** | "Buy" examples built sell instructions, and 22 more threw before building anything | Reported with [corrected code](https://github.com/Mursha3/Mursha3/tree/main/audits/exponent-sdk): [exponent-core#11](https://github.com/exponent-finance/exponent-core/issues/11) |
| **Rivet** | A coding agent that followed the quickstart got stuck at step 4 | Fix proposed: [rivet#6093](https://github.com/rivet-dev/rivet/pull/6093), with a [public run](https://github.com/Mursha3/docs-checks/actions/runs/49565094405) |

These are 10 of the 35 projects so far: 8 are fixed and 2 are still open. **[See all of them](WORK.md)**, with the cause and the state of each one.

### What you can order

| Package | What you get | Price |
|---|---|---|
| **Docs + Agent Check**<br>SDK, API and AI tools | Up to 400 examples type-checked and up to 40 of them run, plus the log of a coding agent following your quickstart from an empty folder. You get a prioritised error list and 3 of the fixes as PRs, within 5 working days. If we find nothing new that matters, you pay nothing. | **$250**<br>paid after delivery |
| **Docs Review**<br>Solana teams | Pass or fail for every code example on your SDK version, a prioritised list of errors with file, line and fix, and 3 of the fixes as PRs, within 5 working days. | **$150**<br>paid after delivery |
| **Quickstart + API reference** | A quickstart that runs from an empty folder, and reference entries with tested examples, as PRs in your repo. | from $400 |
| **Docs maintenance** | Docs and changelog updated within 3 working days of each release. | from $300 a month |

Pay by card in USD, or in USDC on Solana. The price is the same.

### Start here

**[Check your docs for free](https://github.com/Mursha3/docs-checks/issues/new?template=docs-check.yml).** Paste a link and get the list of TypeScript and JavaScript examples that do not match your latest npm release, usually within 5 minutes. Here is [a sample answer](https://github.com/Mursha3/docs-checks/issues/1). You can also run it yourself: `npx github:Mursha3/docs-checks <docs link>`.

**[Open an issue](https://github.com/Mursha3/Mursha3/issues/new?title=Docs%20review%20request&body=Repo%3A%20%0ASDK%20version%3A%20%0AWhat%20worries%20you%20most%20in%20the%20docs%3A%20)** with your repo and SDK version if you want us to do the work.

<sub>Small team, supported by AI. We change SDK code only when an example cannot compile without it, and then only types. This is not a security audit.</sub>
