# Corrected code blocks for docs.exponent.finance

Checked against `@exponent-labs/exponent-sdk` 0.9.35 and `@solana/web3.js` 1.98.4 on 2026-12-14.

Every block below compiles under `tsc --strict`. The only errors left are names that the page defines in an earlier step (`connection`, `wallet`, account addresses). Every instruction block was also run in Node: it builds the instruction and compiles into a transaction (offline, with random keys; nothing signed or sent).

A line with a `//` comment marks a change. On the CLMM raw pages every call also changes shape: accounts and args are passed as two arguments, as the SDK signature is `(accounts, args, programId?)`.

## 1. Install command (6 pages)

Pin `@solana/web3.js` to the version the SDK uses, as the strategy vault example pages already do.

| Page | Now | Change to |
| --- | --- | --- |
| [developers/guides/quickstart](https://docs.exponent.finance/developers/guides/quickstart) | `npm install @exponent-labs/exponent-sdk @solana/web3.js bn.js` | `npm install @exponent-labs/exponent-sdk @solana/web3.js@1.98.4 bn.js` |
| [developer-clmm/raw-instructions/overview](https://docs.exponent.finance/developer-clmm/raw-instructions/overview) | `npm install @exponent-labs/exponent-sdk @solana/web3.js @solana/codecs` | `npm install @exponent-labs/exponent-sdk @solana/web3.js@1.98.4 @solana/codecs` |
| [developer-core/raw-instructions/overview](https://docs.exponent.finance/developer-core/raw-instructions/overview) | `npm install @exponent-labs/exponent-sdk @solana/web3.js @solana/codecs` | `npm install @exponent-labs/exponent-sdk @solana/web3.js@1.98.4 @solana/codecs` |
| [developer-core/typescript/instructions/overview](https://docs.exponent.finance/developer-core/typescript/instructions/overview) | `npm install @exponent-labs/exponent-sdk @solana/web3.js` | `npm install @exponent-labs/exponent-sdk @solana/web3.js@1.98.4` |
| [developer-orderbook/typescript/instructions/overview](https://docs.exponent.finance/developer-orderbook/typescript/instructions/overview) | `npm install @exponent-labs/exponent-sdk @solana/web3.js` | `npm install @exponent-labs/exponent-sdk @solana/web3.js@1.98.4` |
| [developer-tranching/typescript/instructions/overview](https://docs.exponent.finance/developer-tranching/typescript/instructions/overview) | `npm install @exponent-labs/exponent-sdk @solana/web3.js` | `npm install @exponent-labs/exponent-sdk @solana/web3.js@1.98.4` |

## 2. CLMM raw instructions (20 pages)

### [raw-add-liquidity](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-add-liquidity)

Also: add `instructionsSysvar`; pass both tick key overrides as `null`. The Args table calls them "u32 (optional)", but the fields are required (`number | null`): leaving them out sends `Some(0)`.

```typescript
import { createAddLiquidityInstruction } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey, SystemProgram, SYSVAR_INSTRUCTIONS_PUBKEY } from "@solana/web3.js";

const ix = createAddLiquidityInstruction(
  {
    owner: ownerKeypair.publicKey,
    market: marketAddress,
    ticks: ticksAccount,
    lpPosition: lpPositionAccount,
    tokenPtSrc: ownerPtTokenAccount,
    tokenSySrc: ownerSyTokenAccount,
    tokenPtEscrow: marketPtEscrow,
    tokenSyEscrow: marketSyEscrow,
    addressLookupTable: lookupTableAddress,
    tokenProgram: tokenProgramId,
    syProgram: syProgramId,
    systemProgram: SystemProgram.programId,
    instructionsSysvar: SYSVAR_INSTRUCTIONS_PUBKEY, // required, missing in the docs
    rent: rentSysvar,
    eventAuthority: eventAuthorityPda,
    program: clmmProgramId,
  },
  {
    maxSyInToAdd: 1_000_000_000n,
    maxPtInToAdd: 500_000_000n,
    lowerTickKeyOptional: null, // required; omitting it encodes Some(0), not None
    upperTickKeyOptional: null,
  }
);
```

### [raw-buy-pt-exact-out](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-buy-pt-exact-out)

Also: `SwapDirection.SyToPt`. In the Args table, replace "Set to `{ buyPt: {} }` to buy PT" with "`SwapDirection.SyToPt` to buy PT".

```typescript
import { createTradePtExactOutInstruction, SwapDirection } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey } from "@solana/web3.js";

const ix = createTradePtExactOutInstruction(
  {
    trader: traderKeypair.publicKey,
    market: new PublicKey("market..."),
    ticks: new PublicKey("ticks..."),
    tokenSyTrader: new PublicKey("tokenSyTrader..."),
    tokenPtTrader: new PublicKey("tokenPtTrader..."),
    tokenSyEscrow: new PublicKey("tokenSyEscrow..."),
    tokenPtEscrow: new PublicKey("tokenPtEscrow..."),
    addressLookupTable: new PublicKey("lookupTable..."),
    tokenProgram: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
    syProgram: new PublicKey("syProgram..."),
    tokenFeeTreasurySy: new PublicKey("tokenFeeTreasurySy..."),
    tokenFeeTreasuryPt: new PublicKey("tokenFeeTreasuryPt..."),
    eventAuthority: new PublicKey("eventAuthority..."),
    program: new PublicKey("program..."),
  },
  {
    amountOut: 1_000_000n,
    swapDirection: SwapDirection.SyToPt, // was { buyPt: {} }, which encodes as 0 = PtToSy
    amountInConstraint: 1_100_000n,
    priceSpotLimit: 0.95,
  }
);
```

### [raw-buy-pt](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-buy-pt)

```typescript
import { createBuyPtInstruction } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey, SystemProgram } from "@solana/web3.js";

const ix = createBuyPtInstruction(
  {
    buyer: buyerKeypair.publicKey,
    market: marketAddress,
    tokenSyTrader: buyerSyTokenAccount,
    tokenPtTrader: buyerPtTokenAccount,
    tokenSyEscrow: marketSyEscrow,
    tokenPtEscrow: marketPtEscrow,
    addressLookupTable: lookupTableAddress,
    tokenProgram: tokenProgramId,
    syProgram: syProgramId,
    ticks: ticksAccount,
    tokenFeeTreasurySy: feeTreasurySyAccount,
    tokenFeeTreasuryPt: feeTreasuryPtAccount,
    eventAuthority: eventAuthorityPda,
    program: clmmProgramId,
  },
  {
    minPtAmount: 900_000_000n,
    baseAmount: 1_000_000_000n,
    priceSpotLimit: 1.05,
    mintSyRemAccountsUntil: 5,
  }
);
```

### [raw-buy-yt](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-buy-yt)

```typescript
import { createBuyYtInstruction } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey, SystemProgram } from "@solana/web3.js";

const ix = createBuyYtInstruction(
  {
    trader: traderKeypair.publicKey,
    market: marketAddress,
    ticks: ticksAccount,
    tokenSyTrader: traderSyTokenAccount,
    tokenYtTrader: traderYtTokenAccount,
    tokenPtTrader: traderPtTokenAccount,
    tokenSyEscrow: marketSyEscrow,
    tokenPtEscrow: marketPtEscrow,
    tokenYtEscrow: marketYtEscrow,
    tokenFeeTreasurySy: feeTreasurySyAccount,
    tokenFeeTreasuryPt: feeTreasuryPtAccount,
    tokenProgram: tokenProgramId,
    addressLookupTable: lookupTableAddress,
    syProgram: syProgramId,
    exponentCoreProgram: exponentCoreProgramId,
    eventAuthority: eventAuthorityPda,
    program: clmmProgramId,
  },
  {
    syIn: 1_000_000_000n,
    minYtOut: 900_000_000n,
    priceSpotLimit: 1.05,
  }
);
```

### [raw-deposit-liquidity](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-deposit-liquidity)

Also: add `instructionsSysvar`.

```typescript
import { createDepositLiquidityInstruction } from "@exponent-labs/exponent-sdk/client/clmm";
import { Keypair, PublicKey, SystemProgram, SYSVAR_INSTRUCTIONS_PUBKEY } from "@solana/web3.js";

const lpPositionKeypair = Keypair.generate();

const ix = createDepositLiquidityInstruction(
  {
    depositor: depositorKeypair.publicKey,
    market: marketAddress,
    ticks: ticksAccount,
    lpPosition: lpPositionKeypair.publicKey,
    tokenPtSrc: depositorPtTokenAccount,
    tokenSySrc: depositorSyTokenAccount,
    tokenPtEscrow: marketPtEscrow,
    tokenSyEscrow: marketSyEscrow,
    addressLookupTable: lookupTableAddress,
    tokenProgram: tokenProgramId,
    syProgram: syProgramId,
    systemProgram: SystemProgram.programId,
    instructionsSysvar: SYSVAR_INSTRUCTIONS_PUBKEY, // required, missing in the docs
    eventAuthority: eventAuthorityPda,
    program: clmmProgramId,
  },
  {
    lowerTickKey: 100,
    upperTickKey: 200,
    maxSyIn: 1_000_000_000n,
    maxPtIn: 500_000_000n,
  }
);
```

### [raw-sell-pt-exact-out](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-sell-pt-exact-out)

Also: `SwapDirection.PtToSy`. In the Args table, replace "Set to `{ sellPt: {} }`" with "`SwapDirection.PtToSy`".

```typescript
import { createTradePtExactOutInstruction, SwapDirection } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey } from "@solana/web3.js";

const ix = createTradePtExactOutInstruction(
  {
    trader: traderKeypair.publicKey,
    market: new PublicKey("market..."),
    ticks: new PublicKey("ticks..."),
    tokenSyTrader: new PublicKey("tokenSyTrader..."),
    tokenPtTrader: new PublicKey("tokenPtTrader..."),
    tokenSyEscrow: new PublicKey("tokenSyEscrow..."),
    tokenPtEscrow: new PublicKey("tokenPtEscrow..."),
    addressLookupTable: new PublicKey("lookupTable..."),
    tokenProgram: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
    syProgram: new PublicKey("syProgram..."),
    tokenFeeTreasurySy: new PublicKey("tokenFeeTreasurySy..."),
    tokenFeeTreasuryPt: new PublicKey("tokenFeeTreasuryPt..."),
    eventAuthority: new PublicKey("eventAuthority..."),
    program: new PublicKey("program..."),
  },
  {
    amountOut: 1_000_000n,
    swapDirection: SwapDirection.PtToSy, // was { sellPt: {} }, which encodes as 0 = PtToSy
    amountInConstraint: 1_100_000n,
    priceSpotLimit: 1.05,
  }
);
```

### [raw-sell-pt](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-sell-pt)

```typescript
import { createSellPtInstruction } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey, SystemProgram } from "@solana/web3.js";

const ix = createSellPtInstruction(
  {
    seller: sellerKeypair.publicKey,
    market: marketAddress,
    tokenSyTrader: sellerSyTokenAccount,
    tokenPtTrader: sellerPtTokenAccount,
    tokenSyEscrow: marketSyEscrow,
    tokenPtEscrow: marketPtEscrow,
    addressLookupTable: lookupTableAddress,
    tokenProgram: tokenProgramId,
    syProgram: syProgramId,
    tokenFeeTreasurySy: feeTreasurySyAccount,
    tokenFeeTreasuryPt: feeTreasuryPtAccount,
    ticks: ticksAccount,
    eventAuthority: eventAuthorityPda,
    program: clmmProgramId,
  },
  {
    amountPt: 1_000_000_000n,
    minBaseAmount: 900_000_000n,
    priceSpotLimit: 0.95,
    redeemSyRemAccountsUntil: 5,
  }
);
```

### [raw-sell-yt](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-sell-yt)

```typescript
import { createSellYtInstruction } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey, SystemProgram } from "@solana/web3.js";

const ix = createSellYtInstruction(
  {
    trader: traderKeypair.publicKey,
    market: marketAddress,
    ticks: ticksAccount,
    tokenYtTrader: traderYtTokenAccount,
    tokenPtTrader: traderPtTokenAccount,
    tokenSyTrader: traderSyTokenAccount,
    tokenSyEscrow: marketSyEscrow,
    tokenPtEscrow: marketPtEscrow,
    tokenYtEscrow: marketYtEscrow,
    addressLookupTable: lookupTableAddress,
    tokenFeeTreasurySy: feeTreasurySyAccount,
    tokenFeeTreasuryPt: feeTreasuryPtAccount,
    tokenProgram: tokenProgramId,
    syProgram: syProgramId,
    exponentCoreProgram: exponentCoreProgramId,
    eventAuthority: eventAuthorityPda,
    program: clmmProgramId,
  },
  {
    ytIn: 1_000_000_000n,
    minSyOut: 900_000_000n,
    priceSpotLimit: 0.95,
  }
);
```

### [raw-trade-pt-exact-out](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-trade-pt-exact-out)

Also: `SwapDirection.SyToPt`. In the Args table, the values are `SwapDirection.SyToPt` and `SwapDirection.PtToSy`, not `BuyPt` and `SellPt`.

```typescript
import { createTradePtExactOutInstruction, SwapDirection } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey, SystemProgram } from "@solana/web3.js";

const ix = createTradePtExactOutInstruction(
  {
    trader: traderKeypair.publicKey,
    market: marketAddress,
    ticks: ticksAccount,
    tokenSyTrader: traderSyTokenAccount,
    tokenPtTrader: traderPtTokenAccount,
    tokenSyEscrow: marketSyEscrow,
    tokenPtEscrow: marketPtEscrow,
    addressLookupTable: lookupTableAddress,
    tokenProgram: tokenProgramId,
    syProgram: syProgramId,
    tokenFeeTreasurySy: feeTreasurySyAccount,
    tokenFeeTreasuryPt: feeTreasuryPtAccount,
    eventAuthority: eventAuthorityPda,
    program: clmmProgramId,
  },
  {
    amountOut: 1_000_000_000n,
    swapDirection: SwapDirection.SyToPt, // was { buyPt: {} }, which encodes as 0 = PtToSy
    amountInConstraint: 1_100_000_000n,
    priceSpotLimit: 1.05,
  }
);
```

### [raw-trade-pt](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-trade-pt)

Also: `SwapDirection.SyToPt`. In the Args table, the values are `SwapDirection.SyToPt` and `SwapDirection.PtToSy`, not `BuyPt` and `SellPt`.

```typescript
import { createTradePtInstruction, SwapDirection } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey, SystemProgram } from "@solana/web3.js";

const ix = createTradePtInstruction(
  {
    trader: traderKeypair.publicKey,
    market: marketAddress,
    ticks: ticksAccount,
    tokenSyTrader: traderSyTokenAccount,
    tokenPtTrader: traderPtTokenAccount,
    tokenSyEscrow: marketSyEscrow,
    tokenPtEscrow: marketPtEscrow,
    addressLookupTable: lookupTableAddress,
    tokenProgram: tokenProgramId,
    syProgram: syProgramId,
    tokenFeeTreasurySy: feeTreasurySyAccount,
    tokenFeeTreasuryPt: feeTreasuryPtAccount,
    eventAuthority: eventAuthorityPda,
    program: clmmProgramId,
  },
  {
    amountIn: 1_000_000_000n,
    swapDirection: SwapDirection.SyToPt, // was { buyPt: {} }, which encodes as 0 = PtToSy
    amountOutConstraint: 900_000_000n,
    priceSpotLimit: 1.05,
  }
);
```

### [raw-withdraw-liquidity](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-withdraw-liquidity)

```typescript
import { createWithdrawLiquidityInstruction } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey, SystemProgram } from "@solana/web3.js";

const ix = createWithdrawLiquidityInstruction(
  {
    owner: ownerKeypair.publicKey,
    market: marketAddress,
    lpPosition: lpPositionAccount,
    ticks: ticksAccount,
    tokenPtDst: ownerPtTokenAccount,
    tokenSyDst: ownerSyTokenAccount,
    tokenPtEscrow: marketPtEscrow,
    tokenSyEscrow: marketSyEscrow,
    addressLookupTable: lookupTableAddress,
    tokenProgram: tokenProgramId,
    syProgram: syProgramId,
    systemProgram: SystemProgram.programId,
    eventAuthority: eventAuthorityPda,
    program: clmmProgramId,
  },
  {
    liquidityToRemove: 500_000_000n,
    minPtOut: 200_000_000n,
    minSyOut: 200_000_000n,
  }
);
```

### [raw-wrapper-buy-pt](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-wrapper-buy-pt)

```typescript
import { createBuyPtInstruction } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey } from "@solana/web3.js";

const ix = createBuyPtInstruction(
  {
    buyer: buyerKeypair.publicKey,
    market: new PublicKey("market..."),
    tokenSyTrader: new PublicKey("tokenSyTrader..."),
    tokenPtTrader: new PublicKey("tokenPtTrader..."),
    tokenSyEscrow: new PublicKey("tokenSyEscrow..."),
    tokenPtEscrow: new PublicKey("tokenPtEscrow..."),
    addressLookupTable: new PublicKey("lookupTable..."),
    tokenProgram: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
    syProgram: new PublicKey("syProgram..."),
    ticks: new PublicKey("ticks..."),
    tokenFeeTreasurySy: new PublicKey("tokenFeeTreasurySy..."),
    tokenFeeTreasuryPt: new PublicKey("tokenFeeTreasuryPt..."),
    eventAuthority: new PublicKey("eventAuthority..."),
    program: new PublicKey("program..."),
  },
  {
    minPtAmount: 950_000n,
    baseAmount: 1_000_000n,
    priceSpotLimit: 0.95,
    mintSyRemAccountsUntil: 3,
  }
);
```

### [raw-wrapper-buy-yt](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-wrapper-buy-yt)

```typescript
import { createWrapperBuyYtInstruction } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey, SystemProgram } from "@solana/web3.js";

const ix = createWrapperBuyYtInstruction(
  {
    buyer: buyerKeypair.publicKey,
    market: marketAddress,
    tokenSyTrader: buyerSyTokenAccount,
    tokenYtTrader: buyerYtTokenAccount,
    tokenPtTrader: buyerPtTokenAccount,
    tokenSyEscrow: marketSyEscrow,
    tokenPtEscrow: marketPtEscrow,
    tokenYtEscrow: marketYtEscrow,
    marketAddressLookupTable: lookupTableAddress,
    tokenProgram: tokenProgramId,
    syProgram: syProgramId,
    systemProgram: SystemProgram.programId,
    tokenFeeTreasurySy: feeTreasurySyAccount,
    tokenFeeTreasuryPt: feeTreasuryPtAccount,
    ticks: ticksAccount,
    exponentCoreProgram: exponentCoreProgramId,
    eventAuthority: eventAuthorityPda,
    program: clmmProgramId,
  },
  {
    ytOut: 1_000_000_000n,
    maxBaseAmount: 1_100_000_000n,
    mintSyAccountsLength: 5,
    depositYtAccountsUntil: 3,
  }
);
```

### [raw-wrapper-provide-liquidity-base](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-wrapper-provide-liquidity-base)

Also: add `instructionsSysvar`.

```typescript
import { createWrapperProvideLiquidityBaseInstruction } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey, SystemProgram, SYSVAR_INSTRUCTIONS_PUBKEY } from "@solana/web3.js";

const ix = createWrapperProvideLiquidityBaseInstruction(
  {
    depositor: depositorKeypair.publicKey,
    market: new PublicKey("market..."),
    ticks: new PublicKey("ticks..."),
    tokenPtEscrow: new PublicKey("tokenPtEscrow..."),
    tokenSyEscrow: new PublicKey("tokenSyEscrow..."),
    tokenSyDepositor: new PublicKey("tokenSyDepositor..."),
    tokenPtDepositor: new PublicKey("tokenPtDepositor..."),
    tokenFeeTreasurySy: new PublicKey("tokenFeeTreasurySy..."),
    tokenFeeTreasuryPt: new PublicKey("tokenFeeTreasuryPt..."),
    mintPt: new PublicKey("mintPt..."),
    tokenProgram: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
    marketAddressLookupTable: new PublicKey("lookupTable..."),
    syProgram: new PublicKey("syProgram..."),
    exponentCoreProgram: new PublicKey("exponentCoreProgram..."),
    lpPosition: new PublicKey("lpPosition..."),
    systemProgram: SystemProgram.programId,
    instructionsSysvar: SYSVAR_INSTRUCTIONS_PUBKEY, // required, missing in the docs
    rent: new PublicKey("SysvarRent111111111111111111111111111111111"),
    eventAuthority: new PublicKey("eventAuthority..."),
    program: new PublicKey("program..."),
  },
  {
    lowerTickKey: 0,
    upperTickKey: 100,
    minLpOut: 900_000n,
    mintSyAccountsUntil: 3,
    externalPtToBuy: 500_000n,
    externalSyConstraint: 600_000n,
  }
);
```

### [raw-wrapper-provide-liquidity-classic](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-wrapper-provide-liquidity-classic)

Also: add `instructionsSysvar`.

```typescript
import { createWrapperProvideLiquidityClassicInstruction } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey, SystemProgram, SYSVAR_INSTRUCTIONS_PUBKEY } from "@solana/web3.js";

const ix = createWrapperProvideLiquidityClassicInstruction(
  {
    depositor: depositorKeypair.publicKey,
    market: new PublicKey("market..."),
    ticks: new PublicKey("ticks..."),
    tokenPtEscrow: new PublicKey("tokenPtEscrow..."),
    tokenSyEscrow: new PublicKey("tokenSyEscrow..."),
    tokenSyDepositor: new PublicKey("tokenSyDepositor..."),
    tokenPtDepositor: new PublicKey("tokenPtDepositor..."),
    tokenProgram: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
    marketAddressLookupTable: new PublicKey("lookupTable..."),
    syProgram: new PublicKey("syProgram..."),
    lpPosition: new PublicKey("lpPosition..."),
    systemProgram: SystemProgram.programId,
    instructionsSysvar: SYSVAR_INSTRUCTIONS_PUBKEY, // required, missing in the docs
    rent: new PublicKey("SysvarRent111111111111111111111111111111111"),
    eventAuthority: new PublicKey("eventAuthority..."),
    program: new PublicKey("program..."),
  },
  {
    lowerTick: 0,
    upperTick: 100,
    amountBase: 1_000_000n,
    amountPt: 500_000n,
    minLpOut: 900_000n,
    mintSyAccountsUntil: 3,
  }
);
```

### [raw-wrapper-provide-liquidity](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-wrapper-provide-liquidity)

Also: add `instructionsSysvar`.

```typescript
import { createWrapperProvideLiquidityInstruction } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey, SystemProgram, SYSVAR_INSTRUCTIONS_PUBKEY } from "@solana/web3.js";

const ix = createWrapperProvideLiquidityInstruction(
  {
    depositor: depositorKeypair.publicKey,
    market: new PublicKey("market..."),
    ticks: new PublicKey("ticks..."),
    tokenPtEscrow: new PublicKey("tokenPtEscrow..."),
    tokenYtEscrow: new PublicKey("tokenYtEscrow..."),
    tokenSyEscrow: new PublicKey("tokenSyEscrow..."),
    tokenSyDepositor: new PublicKey("tokenSyDepositor..."),
    tokenYtDepositor: new PublicKey("tokenYtDepositor..."),
    tokenPtDepositor: new PublicKey("tokenPtDepositor..."),
    mintYt: new PublicKey("mintYt..."),
    mintPt: new PublicKey("mintPt..."),
    tokenProgram: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
    marketAddressLookupTable: new PublicKey("lookupTable..."),
    syProgram: new PublicKey("syProgram..."),
    exponentCoreProgram: new PublicKey("exponentCoreProgram..."),
    lpPosition: new PublicKey("lpPosition..."),
    systemProgram: SystemProgram.programId,
    instructionsSysvar: SYSVAR_INSTRUCTIONS_PUBKEY, // required, missing in the docs
    rent: new PublicKey("SysvarRent111111111111111111111111111111111"),
    eventAuthority: new PublicKey("eventAuthority..."),
    program: new PublicKey("program..."),
  },
  {
    lowerTick: 0,
    upperTick: 100,
    amountBase: 1_000_000n,
    minLpOut: 900_000n,
    mintSyRemAccountsUntil: 3,
    depositYtAccountsUntil: 5,
  }
);
```

### [raw-wrapper-sell-pt](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-wrapper-sell-pt)

```typescript
import { createSellPtInstruction } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey } from "@solana/web3.js";

const ix = createSellPtInstruction(
  {
    seller: sellerKeypair.publicKey,
    market: new PublicKey("market..."),
    tokenSyTrader: new PublicKey("tokenSyTrader..."),
    tokenPtTrader: new PublicKey("tokenPtTrader..."),
    tokenSyEscrow: new PublicKey("tokenSyEscrow..."),
    tokenPtEscrow: new PublicKey("tokenPtEscrow..."),
    addressLookupTable: new PublicKey("lookupTable..."),
    tokenProgram: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
    syProgram: new PublicKey("syProgram..."),
    tokenFeeTreasurySy: new PublicKey("tokenFeeTreasurySy..."),
    tokenFeeTreasuryPt: new PublicKey("tokenFeeTreasuryPt..."),
    ticks: new PublicKey("ticks..."),
    eventAuthority: new PublicKey("eventAuthority..."),
    program: new PublicKey("program..."),
  },
  {
    amountPt: 1_000_000n,
    minBaseAmount: 950_000n,
    priceSpotLimit: 1.05,
    redeemSyRemAccountsUntil: 3,
  }
);
```

### [raw-wrapper-sell-yt](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-wrapper-sell-yt)

Also: add `withdrawYtAccountsUntil` (required u8; leaving it out sends 0). The Args table needs this row too. The value 3 mirrors `redeemSyAccountsUntil`; please set the right value for the example.

```typescript
import { createWrapperSellYtInstruction } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey } from "@solana/web3.js";

const ix = createWrapperSellYtInstruction(
  {
    seller: sellerKeypair.publicKey,
    market: new PublicKey("market..."),
    tokenSyTrader: new PublicKey("tokenSyTrader..."),
    tokenYtTrader: new PublicKey("tokenYtTrader..."),
    tokenPtTrader: new PublicKey("tokenPtTrader..."),
    tokenSyEscrow: new PublicKey("tokenSyEscrow..."),
    tokenYtEscrow: new PublicKey("tokenYtEscrow..."),
    tokenPtEscrow: new PublicKey("tokenPtEscrow..."),
    marketAddressLookupTable: new PublicKey("lookupTable..."),
    tokenProgram: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
    syProgram: new PublicKey("syProgram..."),
    tokenFeeTreasurySy: new PublicKey("tokenFeeTreasurySy..."),
    tokenFeeTreasuryPt: new PublicKey("tokenFeeTreasuryPt..."),
    ticks: new PublicKey("ticks..."),
    exponentCoreProgram: new PublicKey("exponentCoreProgram..."),
    eventAuthority: new PublicKey("eventAuthority..."),
    program: new PublicKey("program..."),
  },
  {
    ytAmount: 1_000_000n,
    minBaseAmount: 950_000n,
    redeemSyAccountsUntil: 3,
    withdrawYtAccountsUntil: 3, // required u8, missing in the docs (omitted = 0)
  }
);
```

### [raw-wrapper-withdraw-liquidity-classic](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-wrapper-withdraw-liquidity-classic)

```typescript
import { createWrapperWithdrawLiquidityClassicInstruction } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey, SystemProgram } from "@solana/web3.js";

const ix = createWrapperWithdrawLiquidityClassicInstruction(
  {
    withdrawer: withdrawerKeypair.publicKey,
    market: new PublicKey("market..."),
    ticks: new PublicKey("ticks..."),
    tokenPtEscrow: new PublicKey("tokenPtEscrow..."),
    tokenSyEscrow: new PublicKey("tokenSyEscrow..."),
    tokenSyWithdrawer: new PublicKey("tokenSyWithdrawer..."),
    tokenPtWithdrawer: new PublicKey("tokenPtWithdrawer..."),
    tokenProgram: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
    marketAddressLookupTable: new PublicKey("lookupTable..."),
    syProgram: new PublicKey("syProgram..."),
    lpPosition: new PublicKey("lpPosition..."),
    systemProgram: SystemProgram.programId,
    eventAuthority: new PublicKey("eventAuthority..."),
    program: new PublicKey("program..."),
  },
  {
    amountLp: 1_000_000n,
    redeemSyAccountsLength: 3,
  }
);
```

### [raw-wrapper-withdraw-liquidity](https://docs.exponent.finance/developer-clmm/raw-instructions/raw-wrapper-withdraw-liquidity)

```typescript
import { createWrapperWithdrawLiquidityInstruction } from "@exponent-labs/exponent-sdk/client/clmm";
import { PublicKey, SystemProgram } from "@solana/web3.js";

const ix = createWrapperWithdrawLiquidityInstruction(
  {
    withdrawer: withdrawerKeypair.publicKey,
    market: new PublicKey("market..."),
    ticks: new PublicKey("ticks..."),
    tokenPtEscrow: new PublicKey("tokenPtEscrow..."),
    tokenSyEscrow: new PublicKey("tokenSyEscrow..."),
    tokenSyWithdrawer: new PublicKey("tokenSyWithdrawer..."),
    tokenPtWithdrawer: new PublicKey("tokenPtWithdrawer..."),
    tokenProgram: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
    marketAddressLookupTable: new PublicKey("lookupTable..."),
    syProgram: new PublicKey("syProgram..."),
    tokenFeeTreasurySy: new PublicKey("tokenFeeTreasurySy..."),
    tokenFeeTreasuryPt: new PublicKey("tokenFeeTreasuryPt..."),
    lpPosition: new PublicKey("lpPosition..."),
    systemProgram: SystemProgram.programId,
    eventAuthority: new PublicKey("eventAuthority..."),
    program: new PublicKey("program..."),
  },
  {
    amountLp: 1_000_000n,
    syConstraint: 600_000n,
    redeemSyAccountsLength: 3,
  }
);
```

## 3. Order book raw instructions (4 pages)

### [raw-market-offer](https://docs.exponent.finance/developer-orderbook/raw-instructions/raw-market-offer)

`offerType: OfferType.BuyYt`. The docs object `{ buyYt: {} }` is encoded as 0, which is `SellYt`. In the Args table, the values are `OfferType.SellYt` and `OfferType.BuyYt`.

```typescript
import { createMarketOfferInstruction, OfferType } from "@exponent-labs/exponent-sdk/client/orderbook";
import { PublicKey } from "@solana/web3.js";

const ix = createMarketOfferInstruction(
  {
    trader: wallet.publicKey,
    orderbook: orderbookAddress,
    vault: vaultAddress,
    cpiAccountOrderbook: cpiAccountsOrderbook,
    yieldPosition: yieldPositionAddress,
    tokenEscrowYt: orderbookYtEscrow,
    tokenEscrowSy: orderbookSyEscrow,
    tokenEscrowPt: orderbookPtEscrow,
    tokenSyTrader: userSyTokenAccount,
    tokenYtTrader: userYtTokenAccount,
    tokenPtTrader: userPtTokenAccount,
    systemProgram: SYSTEM_PROGRAM_ID,
    syProgram: syProgramId,
    tokenProgram: TOKEN_2022_PROGRAM_ID,
    exponentCore: EXPONENT_CORE_PROGRAM_ID,
    addressLookupTable: vaultLookupTable,
    eventAuthority: eventAuthorityPda,
    program: EXPONENT_ORDERBOOK_PROGRAM_ID,
  },
  {
    maxPriceApy: 7.5,
    amount: BigInt(1_000_000),
    minAmountOut: BigInt(900_000),
    offerType: OfferType.BuyYt, // was { buyYt: {} }, which encodes as 0 = SellYt
    virtualOffer: false,
  }
);
```

### [raw-post-offer](https://docs.exponent.finance/developer-orderbook/raw-instructions/raw-post-offer)

`offerTypeFlag: OfferType.SellYt` (the docs object happens to encode as 0 = SellYt, but fails `tsc` and invites `{ buyYt: {} }`, which would also send SellYt). `options: offerOptions("FillOrKill", [false])`: the docs object throws `SolanaError: Invalid discriminated union variant`. Add `offerIdx: null` (the SDK class default); leaving it out sends `Some(0)`. Update the Args table (`offerTypeFlag`, `options`, add `offerIdx`).

```typescript
import { createPostOfferInstruction, OfferType, offerOptions } from "@exponent-labs/exponent-sdk/client/orderbook";
import { PublicKey } from "@solana/web3.js";

const ix = createPostOfferInstruction(
  {
    trader: wallet.publicKey,
    orderbook: orderbookAddress,
    vault: vaultAddress,
    cpiAccountOrderbook: cpiAccountsOrderbook,
    yieldPosition: yieldPositionAddress,
    tokenEscrowYt: orderbookYtEscrow,
    tokenEscrowSy: orderbookSyEscrow,
    tokenEscrowPt: orderbookPtEscrow,
    tokenSyTrader: userSyTokenAccount,
    tokenYtTrader: userYtTokenAccount,
    tokenPtTrader: userPtTokenAccount,
    systemProgram: SYSTEM_PROGRAM_ID,
    syProgram: syProgramId,
    tokenProgram: TOKEN_2022_PROGRAM_ID,
    exponentCore: EXPONENT_CORE_PROGRAM_ID,
    addressLookupTable: vaultLookupTable,
    eventAuthority: eventAuthorityPda,
    program: EXPONENT_ORDERBOOK_PROGRAM_ID,
  },
  {
    priceApy: 5.25,
    amount: BigInt(1_000_000),
    offerTypeFlag: OfferType.SellYt,
    virtualOffer: false,
    expirySeconds: 86400,
    offerIdx: null, // required; omitting it encodes Some(0) instead of None
    options: offerOptions("FillOrKill", [false]), // { fillOrKill: [false] } throws "Invalid discriminated union variant"
  }
);
```

### [raw-wrapper-market-offer](https://docs.exponent.finance/developer-orderbook/raw-instructions/raw-wrapper-market-offer)

`offerType: OfferType.BuyYt` (same as above). The last field is spelled `redeemSyOrDepsoitYtAccountsUntil` in the IDL and the SDK; the correctly spelled name in the docs is ignored and always sends 0. Update the Args table row too.

```typescript
import { createWrapperMarketOfferInstruction, OfferType } from "@exponent-labs/exponent-sdk/client/orderbook";
import { PublicKey, SystemProgram } from "@solana/web3.js";

const ix = createWrapperMarketOfferInstruction(
  {
    trader: wallet.publicKey,
    orderbook: orderbookAddress,
    vault: vaultAddress,
    cpiAccountOrderbook: cpiAccountsOrderbook,
    yieldPosition: yieldPositionPda,
    tokenEscrowYt: orderbookEscrowYt,
    tokenEscrowSy: orderbookEscrowSy,
    tokenEscrowPt: orderbookEscrowPt,
    tokenSyTrader: userSyTokenAccount,
    tokenYtTrader: userYtTokenAccount,
    tokenPtTrader: userPtTokenAccount,
    systemProgram: SystemProgram.programId,
    syProgram: syProgramId,
    tokenProgram: TOKEN_PROGRAM_ID,
    exponentCore: EXPONENT_CORE_PROGRAM_ID,
    addressLookupTable: vaultLookupTable,
    eventAuthority: eventAuthorityPda,
    program: EXPONENT_ORDERBOOK_PROGRAM_ID,
  },
  {
    maxPriceApy: 8.0,
    amountBase: BigInt(500_000),
    minAmountOut: BigInt(490_000),
    offerType: OfferType.BuyYt, // was { buyYt: {} }, which encodes as 0 = SellYt
    virtualOffer: false,
    mintSyOrWithdrawYtAccountsUntil: 0,
    redeemSyOrDepsoitYtAccountsUntil: 0, // IDL spelling; the "Deposit" spelling is silently ignored (always 0)
  }
);
```

### [raw-wrapper-post-offer](https://docs.exponent.finance/developer-orderbook/raw-instructions/raw-wrapper-post-offer)

Same three changes as raw-post-offer: `OfferType.SellYt`, `offerOptions("FillOrKill", [false])`, `offerIdx: null`.

```typescript
import { createWrapperPostOfferInstruction, OfferType, offerOptions } from "@exponent-labs/exponent-sdk/client/orderbook";
import { PublicKey, SystemProgram } from "@solana/web3.js";

const ix = createWrapperPostOfferInstruction(
  {
    trader: wallet.publicKey,
    orderbook: orderbookAddress,
    vault: vaultAddress,
    cpiAccountOrderbook: cpiAccountsOrderbook,
    yieldPosition: yieldPositionPda,
    tokenEscrowYt: orderbookEscrowYt,
    tokenEscrowSy: orderbookEscrowSy,
    tokenEscrowPt: orderbookEscrowPt,
    tokenSyTrader: userSyTokenAccount,
    tokenYtTrader: userYtTokenAccount,
    tokenPtTrader: userPtTokenAccount,
    systemProgram: SystemProgram.programId,
    syProgram: syProgramId,
    tokenProgram: TOKEN_PROGRAM_ID,
    exponentCore: EXPONENT_CORE_PROGRAM_ID,
    addressLookupTable: vaultLookupTable,
    eventAuthority: eventAuthorityPda,
    program: EXPONENT_ORDERBOOK_PROGRAM_ID,
  },
  {
    priceApy: 5.5,
    amountBase: BigInt(1_000_000),
    offerType: OfferType.SellYt,
    virtualOffer: false,
    expirySeconds: 3600,
    offerIdx: null, // required; omitting it encodes Some(0) instead of None
    options: offerOptions("FillOrKill", [false]), // { fillOrKill: [false] } throws "Invalid discriminated union variant"
    mintSyOrWithdrawYtAccountsUntil: 0,
  }
);
```

## 4. `connection.getClock()` (2 pages, 4 blocks)

`Connection` in `@solana/web3.js` 1.x has no `getClock()` method, so these blocks throw `TypeError: connection.getClock is not a function`. Reading the Clock sysvar gives the on-chain time with one RPC call (`unix_timestamp` is the `i64` at byte offset 32). We checked it once against mainnet-beta: it matched local time within 1 second.

The tip under step 1 of the order book quickstart ("Always use `connection.getClock()`…") needs the same change.

### [developer-orderbook/sdk-quickstart](https://docs.exponent.finance/developer-orderbook/sdk-quickstart), "1. Get a Quote"

```typescript
import { SYSVAR_CLOCK_PUBKEY } from "@solana/web3.js";
import { QuoteDirection } from "@exponent-labs/exponent-sdk";

// Connection has no getClock(): read the Clock sysvar (unix_timestamp is the i64 at byte offset 32)
const clockAccount = await connection.getAccountInfo(SYSVAR_CLOCK_PUBKEY);
if (!clockAccount) throw new Error("Clock sysvar not found");
const unixNow = Number(clockAccount.data.readBigInt64LE(32));

const quote = orderbook.getQuote({
  inAmount: 1_000_000_000,
  direction: QuoteDirection.SY_TO_YT,
  unixNow,
  syExchangeRate: 1.000009210084,
});

console.log("Expected output:", quote.outAmount);
console.log("Maker fees:", quote.makerFees);
console.log("Taker fees:", quote.takerFees);
```

### [developer-orderbook/sdk-quickstart](https://docs.exponent.finance/developer-orderbook/sdk-quickstart), "Reading State"

```typescript
import { SYSVAR_CLOCK_PUBKEY } from "@solana/web3.js";
import { QuoteDirection } from "@exponent-labs/exponent-sdk";

// Check your escrow balances
const balances = orderbook.getUserBalances(wallet.publicKey);
console.log("PT:", balances.pt);
console.log("YT:", balances.yt);
console.log("SY:", balances.sy);
console.log("Staked YT:", balances.stakedYt);
console.log("Staged interest:", balances.staged);

// Get a quote for a potential trade
// Connection has no getClock(): read the Clock sysvar (unix_timestamp is the i64 at byte offset 32)
const clockAccount = await connection.getAccountInfo(SYSVAR_CLOCK_PUBKEY);
if (!clockAccount) throw new Error("Clock sysvar not found");
const unixNow = Number(clockAccount.data.readBigInt64LE(32));
const quote = orderbook.getQuote({
  inAmount: 1_000_000_000,
  direction: QuoteDirection.SY_TO_YT,
  unixNow,
  syExchangeRate: 1.0001,
});

// View open orders
const orders = orderbook.getUserOpenOrders(wallet.publicKey);
```

### [developer-orderbook/typescript/read-functions/get-quote](https://docs.exponent.finance/developer-orderbook/typescript/read-functions/get-quote), "Usage"

```typescript
import { Connection, SYSVAR_CLOCK_PUBKEY } from "@solana/web3.js";
import { QuoteDirection } from "@exponent-labs/exponent-sdk"; // missing on the page

// Connection has no getClock(): read the Clock sysvar (unix_timestamp is the i64 at byte offset 32)
const clockAccount = await connection.getAccountInfo(SYSVAR_CLOCK_PUBKEY);
if (!clockAccount) throw new Error("Clock sysvar not found");
const unixNow = Number(clockAccount.data.readBigInt64LE(32));

const quote = orderbook.getQuote({
  // Input amount in lamports
  inAmount: 1_000_000_000,
  // The direction of the trade
  direction: QuoteDirection.SY_TO_PT,
  // Current Unix timestamp from the onchain clock
  unixNow: unixNow,
  // The SY exchange rate (e.g., 1.000009210084)
  syExchangeRate: 1.000009210084,
});

console.log("Expected output:", quote.outAmount);
console.log("Maker fees:", quote.makerFees);
console.log("Taker fees:", quote.takerFees);
```

### [developer-orderbook/typescript/read-functions/get-quote](https://docs.exponent.finance/developer-orderbook/typescript/read-functions/get-quote), "Getting the Unix Timestamp"

```typescript
import { Connection, SYSVAR_CLOCK_PUBKEY } from "@solana/web3.js";

const connection = new Connection("https://api.mainnet-beta.solana.com");
// Connection has no getClock(): read the Clock sysvar (unix_timestamp is the i64 at byte offset 32)
const clockAccount = await connection.getAccountInfo(SYSVAR_CLOCK_PUBKEY);
if (!clockAccount) throw new Error("Clock sysvar not found");
const unixNow = Number(clockAccount.data.readBigInt64LE(32));
```
