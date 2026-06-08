import { getAccount } from "@/lib/stellar";

export type Balances = {
  xlm: number;
};

export async function fetchBalances(publicKey: string): Promise<Balances> {
  const account = await getAccount(publicKey);

  let xlm = 0;
  for (const balance of account.balances) {
    if (balance.asset_type === "native") {
      xlm = Number(balance.balance);
    }
  }

  return { xlm };
}
