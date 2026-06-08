import { TransactionBuilder } from "@stellar/stellar-sdk";
import {
  buildNativePaymentTransaction,
  horizonServer,
  isValidPublicKey,
  NETWORK_PASSPHRASE,
} from "@/lib/stellar";

export async function buildTopUpTransaction(
  sourcePublicKey: string,
  destinationPublicKey: string,
  amount: string,
): Promise<string> {
  if (!isValidPublicKey(destinationPublicKey)) {
    throw new Error("Receiver wallet address is not valid.");
  }

  if (sourcePublicKey === destinationPublicKey) {
    throw new Error("Receiver wallet must be different from the connected wallet.");
  }

  try {
    await horizonServer.loadAccount(destinationPublicKey);
  } catch {
    throw new Error("Receiver wallet could not be loaded. Make sure it is an existing testnet wallet.");
  }

  return buildNativePaymentTransaction(sourcePublicKey, destinationPublicKey, amount);
}

export async function submitSignedTransaction(signedXdr: string): Promise<string> {
  try {
    const transaction = TransactionBuilder.fromXDR(signedXdr, NETWORK_PASSPHRASE);
    const result = await horizonServer.submitTransaction(transaction);
    return result.hash;
  } catch (error) {
    throw mapSubmitError(error);
  }
}

export async function pollTransaction(hash: string): Promise<void> {
  const timeoutAt = Date.now() + 60_000;

  while (Date.now() < timeoutAt) {
    try {
      await horizonServer.transactions().transaction(hash).call();
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 2_000));
    }
  }

  throw new Error("Transaction confirmation timed out after 60 seconds.");
}

function mapSubmitError(error: unknown): Error {
  const maybeError = error as {
    response?: {
      data?: {
        extras?: {
          result_codes?: {
            transaction?: string;
            operations?: string[];
          };
        };
      };
    };
  };

  const transactionCode = maybeError.response?.data?.extras?.result_codes?.transaction;
  const operationCode = maybeError.response?.data?.extras?.result_codes?.operations?.[0];

  if (operationCode === "op_no_destination") {
    return new Error("Receiver wallet was not found on testnet.");
  }

  if (operationCode === "op_underfunded") {
    return new Error("The connected wallet does not have enough XLM for this top-up.");
  }

  if (transactionCode === "tx_bad_seq") {
    return new Error("Wallet sequence is out of date. Refresh and try again.");
  }

  if (transactionCode === "tx_insufficient_fee") {
    return new Error("The wallet needs more XLM for network fees.");
  }

  if (error instanceof Error) {
    return new Error(error.message);
  }

  return new Error("Top-up failed. Check both wallets and try again.");
}
