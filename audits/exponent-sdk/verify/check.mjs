// Reproduces the byte-level findings in ../README.md.
// Offline: no RPC call is made, nothing is signed or sent.
// Run: npm install && node check.mjs
import fs from "node:fs";
import { Connection, Keypair, Transaction, SYSVAR_INSTRUCTIONS_PUBKEY } from "@solana/web3.js";
import * as clmm from "@exponent-labs/exponent-sdk/client/clmm";
import * as ob from "@exponent-labs/exponent-sdk/client/orderbook";

const SDK = "node_modules/@exponent-labs/exponent-sdk/build/client";
const key = () => Keypair.generate().publicKey;
// One random key for every account the SDK interface lists.
const accounts = (mod, file, iface) => {
  const src = fs.readFileSync(`${SDK}/${mod}/instructions/${file}.d.ts`, "utf8");
  const body = src.match(new RegExp(`interface ${iface} \\{([\\s\\S]*?)\\n\\}`))[1];
  return Object.fromEntries([...body.matchAll(/^\s+(\w+)\??:/gm)].map((m) => [m[1], key()]));
};
const hex = (ix) => Buffer.from(ix.data).toString("hex");
const compiles = (ix) => {
  new Transaction({ feePayer: key(), recentBlockhash: key().toBase58() }).add(ix).compileMessage();
  return "transaction compiles";
};
const show = (label, f) => {
  let out;
  try { out = f(); } catch (e) { out = `throws ${e.constructor.name}: ${e.message.split("\n")[0]}`; }
  console.log(`  ${label.padEnd(46)} ${out}`);
};
const head = (t) => console.log(`\n${t}`);

head("2. CLMM swapDirection: raw-buy-pt-exact-out, raw-trade-pt-exact-out, raw-trade-pt, raw-sell-pt-exact-out");
const tAcc = accounts("clmm", "tradePtExactOut", "TradePtExactOutInstructionAccounts");
const tArgs = { amountOut: 1_000_000n, amountInConstraint: 1_100_000n, priceSpotLimit: 0.95 };
show("docs  swapDirection: { buyPt: {} }", () => hex(clmm.createTradePtExactOutInstruction(tAcc, { ...tArgs, swapDirection: { buyPt: {} } })));
show("docs  swapDirection: { sellPt: {} }", () => hex(clmm.createTradePtExactOutInstruction(tAcc, { ...tArgs, swapDirection: { sellPt: {} } })));
show("SwapDirection.PtToSy (sell PT)", () => hex(clmm.createTradePtExactOutInstruction(tAcc, { ...tArgs, swapDirection: clmm.SwapDirection.PtToSy })));
show("SwapDirection.SyToPt (buy PT)", () => hex(clmm.createTradePtExactOutInstruction(tAcc, { ...tArgs, swapDirection: clmm.SwapDirection.SyToPt })));

head("3. Order book offerType: raw-market-offer, raw-wrapper-market-offer");
const mAcc = accounts("orderbook", "marketOffer", "MarketOfferInstructionAccounts");
const mArgs = { maxPriceApy: 7.5, amount: 1_000_000n, minAmountOut: 900_000n, virtualOffer: false };
show("docs  offerType: { buyYt: {} }", () => hex(ob.createMarketOfferInstruction(mAcc, { ...mArgs, offerType: { buyYt: {} } })));
show("OfferType.SellYt", () => hex(ob.createMarketOfferInstruction(mAcc, { ...mArgs, offerType: ob.OfferType.SellYt })));
show("OfferType.BuyYt", () => hex(ob.createMarketOfferInstruction(mAcc, { ...mArgs, offerType: ob.OfferType.BuyYt })));

head("4. Order book options: raw-post-offer, raw-wrapper-post-offer");
const pAcc = accounts("orderbook", "postOffer", "PostOfferInstructionAccounts");
const pArgs = { priceApy: 5.25, amount: 1_000_000n, offerTypeFlag: ob.OfferType.SellYt, virtualOffer: false, expirySeconds: 86400, offerIdx: null };
show("docs  options: { fillOrKill: [false] }", () => hex(ob.createPostOfferInstruction(pAcc, { ...pArgs, options: { fillOrKill: [false] } })));
show('offerOptions("FillOrKill", [false])', () => hex(ob.createPostOfferInstruction(pAcc, { ...pArgs, options: ob.offerOptions("FillOrKill", [false]) })));

head("5. Order book offerIdx: raw-post-offer, raw-wrapper-post-offer");
const { offerIdx, ...pNoIdx } = pArgs;
const pOpt = { ...pNoIdx, options: ob.offerOptions("FillOrKill", [false]) };
show("docs  offerIdx omitted", () => hex(ob.createPostOfferInstruction(pAcc, pOpt)));
show("offerIdx: null (SDK class default)", () => hex(ob.createPostOfferInstruction(pAcc, { ...pOpt, offerIdx: null })));

head("6. Field name: raw-wrapper-market-offer");
const wmAcc = accounts("orderbook", "wrapperMarketOffer", "WrapperMarketOfferInstructionAccounts");
const wmArgs = { maxPriceApy: 8.0, amountBase: 500_000n, minAmountOut: 490_000n, offerType: ob.OfferType.BuyYt, virtualOffer: false, mintSyOrWithdrawYtAccountsUntil: 2 };
show("docs  redeemSyOrDepositYtAccountsUntil: 5", () => hex(ob.createWrapperMarketOfferInstruction(wmAcc, { ...wmArgs, redeemSyOrDepositYtAccountsUntil: 5 })));
show("IDL   redeemSyOrDepsoitYtAccountsUntil: 5", () => hex(ob.createWrapperMarketOfferInstruction(wmAcc, { ...wmArgs, redeemSyOrDepsoitYtAccountsUntil: 5 })));

head("7. CLMM raw call shape: all 20 CLMM raw instruction pages (raw-buy-pt shown)");
const bAcc = accounts("clmm", "buyPt", "BuyPtInstructionAccounts");
const bArgs = { minPtAmount: 900_000_000n, baseAmount: 1_000_000_000n, priceSpotLimit: 1.05, mintSyRemAccountsUntil: 5 };
show("docs  createBuyPtInstruction({ ...accounts, ...args })", () => hex(clmm.createBuyPtInstruction({ ...bAcc, ...bArgs })));
show("createBuyPtInstruction(accounts, args)", () => hex(clmm.createBuyPtInstruction(bAcc, bArgs)));

head("8. instructionsSysvar: raw-add-liquidity, raw-deposit-liquidity, raw-wrapper-provide-liquidity(-base, -classic)");
const aAcc = accounts("clmm", "addLiquidity", "AddLiquidityInstructionAccounts");
const { instructionsSysvar, ...aNoSysvar } = aAcc;
const aArgs = { maxSyInToAdd: 1_000_000_000n, maxPtInToAdd: 500_000_000n, lowerTickKeyOptional: null, upperTickKeyOptional: null };
show("docs  accounts without instructionsSysvar", () => compiles(clmm.createAddLiquidityInstruction(aNoSysvar, aArgs)));
show("instructionsSysvar: SYSVAR_INSTRUCTIONS_PUBKEY", () => compiles(clmm.createAddLiquidityInstruction({ ...aNoSysvar, instructionsSysvar: SYSVAR_INSTRUCTIONS_PUBKEY }, aArgs)));

head("9. Tick keys: raw-add-liquidity");
const { lowerTickKeyOptional, upperTickKeyOptional, ...aNoTicks } = aArgs;
show("docs  tick keys omitted", () => hex(clmm.createAddLiquidityInstruction(aAcc, aNoTicks)));
show("lower/upperTickKeyOptional: null", () => hex(clmm.createAddLiquidityInstruction(aAcc, aArgs)));

head("10. withdrawYtAccountsUntil: raw-wrapper-sell-yt");
const sAcc = accounts("clmm", "wrapperSellYt", "WrapperSellYtInstructionAccounts");
const sArgs = { ytAmount: 1_000_000n, minBaseAmount: 950_000n, redeemSyAccountsUntil: 3 };
show("docs  withdrawYtAccountsUntil omitted", () => hex(clmm.createWrapperSellYtInstruction(sAcc, sArgs)));
show("withdrawYtAccountsUntil: 3", () => hex(clmm.createWrapperSellYtInstruction(sAcc, { ...sArgs, withdrawYtAccountsUntil: 3 })));

head("11. getClock: developer-orderbook/sdk-quickstart, typescript/read-functions/get-quote");
const connection = new Connection("http://127.0.0.1:8899"); // never contacted
show("typeof connection.getClock", () => typeof connection.getClock);
