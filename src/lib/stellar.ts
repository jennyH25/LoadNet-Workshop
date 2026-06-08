import { Asset, BASE_FEE, Horizon, Networks, Operation, StrKey, TransactionBuilder } from "@stellar/stellar-sdk";

export const NETWORK = process.env.NEXT_PUBLIC_NETWORK ?? "testnet";
export const NETWORK_PASSPHRASE =
  process.env.NEXT_PUBLIC_NETWORK_PASSPHRASE ?? Networks.TESTNET;
export const HORIZON_URL =
  process.env.NEXT_PUBLIC_HORIZON_URL ?? "https://horizon-testnet.stellar.org";
export const SOROBAN_RPC_URL =
  process.env.NEXT_PUBLIC_SOROBAN_RPC ?? "https://soroban-testnet.stellar.org";
export const SERVICE_WALLET = process.env.NEXT_PUBLIC_SERVICE_WALLET ?? "";
export const PRICE_PER_MB = Number(process.env.NEXT_PUBLIC_PRICE_PER_MB ?? "0.01");
export const METER_TICK_MS = Number(process.env.NEXT_PUBLIC_METER_TICK_MS ?? "1500");
export const MB_PER_TICK = Number(process.env.NEXT_PUBLIC_MB_PER_TICK ?? "1");

export const horizonServer = new Horizon.Server(HORIZON_URL);
export const XLM = Asset.native();

export function formatAmount(value: number, digits = 2): string {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export async function getAccount(publicKey: string) {
  return horizonServer.loadAccount(publicKey);
}

export function isValidPublicKey(value: string): boolean {
  return StrKey.isValidEd25519PublicKey(value);
}

export async function fundTestnetAccount(publicKey: string): Promise<void> {
  const response = await fetch(`https://friendbot.stellar.org?addr=${encodeURIComponent(publicKey)}`);
  if (!response.ok) {
    const details = await response.text();
    const lowerDetails = details.toLowerCase();

    if (lowerDetails.includes("already exists") || lowerDetails.includes("create_account_already_exist")) {
      throw new Error("This wallet already has testnet XLM. You can skip Friendbot.");
    }

    throw new Error("Friendbot could not fund this wallet right now. If XLM is already shown above, skip this step.");
  }
}

export async function buildNativePaymentTransaction(
  sourcePublicKey: string,
  destinationPublicKey: string,
  amount: string,
): Promise<string> {
  const account = await getAccount(sourcePublicKey);

  const transaction = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      Operation.payment({
        destination: destinationPublicKey,
        asset: XLM,
        amount,
      }),
    )
    .setTimeout(60)
    .build();

  return transaction.toXDR();
}
