# Corrected blocks for docs.upshift.finance (SDK 1.7.0)

Each block below compiles with `tsc --strict` against `@upshiftfinance/sdk` 1.7.0 (placeholders declared where the page relies on earlier context).

## /sdk/quick-start

### Initialize

Replace the `providers` block:

```typescript
import UpshiftSDK from '@upshiftfinance/sdk';

const sdk = new UpshiftSDK({
  appName: 'acme-earn',
  providers: {
    1: 'https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY',     // Ethereum
    42161: 'https://arb-mainnet.g.alchemy.com/v2/YOUR_KEY', // Arbitrum
  },
  solana: {
    rpcUrl: 'https://api.mainnet-beta.solana.com',          // Solana (chain ID -1)
    network: 'mainnet-beta',
  },
});
```

And the bullet under it: "Add chain ID `-1` for Solana." becomes "Add a `solana` entry (`rpcUrl`, `network`, optional `commitment`) for Solana."

### Error handling

"Every public method throws typed errors that extend `UpshiftSDKError`."

```typescript
import { UpshiftValidationError, UpshiftTimeoutError, UpshiftSDKError } from '@upshiftfinance/sdk';

try {
  await sdk.evm.vaultDeposit({ target, wallet, amount: '1' });
} catch (err) {
  if (err instanceof UpshiftValidationError) showFormError(err.message);
  else if (err instanceof UpshiftTimeoutError) scheduleRetry();
  else if (err instanceof UpshiftSDKError) report(err.code);
  else throw err;
}
```

## /sdk/solana-actions

### Setup

```typescript
import UpshiftSDK from '@upshiftfinance/sdk';

const sdk = new UpshiftSDK({
  appName: '<APP_NAME>', // required
  solana: {
    rpcUrl: 'https://api.mainnet-beta.solana.com', // Solana Mainnet
    network: 'mainnet-beta',
  },
});

// Access Solana adapter
const solana = sdk.solana;
```

### Custom RPC endpoint

```typescript
const sdk = new UpshiftSDK({
  appName: '<APP_NAME>', // required
  solana: {
    rpcUrl: 'https://solana-mainnet.g.alchemy.com/v2/YOUR_KEY',
    network: 'mainnet-beta',
  },
});
```

The same change applies to the `new UpshiftSDK({ ... })` call inside the `SolanaVaultDeposit` and `SolanaVaultWithdraw` components.

### Query vault data

`vault` is typed `IAddress` (an EVM `0x…` string), so a base58 address needs a cast, as in `upshift-starter`:

```typescript
import UpshiftSDK, { type IAddress } from '@upshiftfinance/sdk';

const vault = await sdk.getVault({
  vault: 'VaultProgramId...' as IAddress,
  chainId: -1, // Solana mainnet
});

const vaultWithPosition = await sdk.getVault({
  vault: 'VaultProgramId...' as IAddress,
  chainId: -1,
  options: { solanaWallet: 'UserPublicKey...' },
});
```

### getToken()

The result has `address`, `symbol`, `decimals`, `name` and `image` (no `supply`), and can be `null`:

```typescript
const token = await Solana.utils.getToken({
  mintAddress: 'MintPublicKey...',
  endpoint: 'https://api.mainnet-beta.solana.com',
  connection: sdk.solana.connection,
});

if (token) {
  console.log('Symbol:', token.symbol);
  console.log('Decimals:', token.decimals);
}
```
