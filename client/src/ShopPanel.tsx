import { buyPrice, descOf, getNpc, MAX_TRADE_QTY, nameOf, sellPrice, THEME } from "../../shared/src/index";
import { reportLines } from "./report";
import { api } from "./trpc";
import type { Me, Notify, Run } from "./types";
import NpcQuests from "./NpcQuests";

export default function ShopPanel({ me, npcId, run, notify, onLeave }: { me: Me; npcId: string; run: Run; notify: Notify; onLeave: () => void }) {
  const sells = getNpc(npcId)?.sells ?? [];
  const sellableItems = me.inventory.filter((inv) => sellPrice(npcId, inv.itemId) !== null);
  const sellAllQty = (_itemId: string, qty: number): number => Math.min(qty, MAX_TRADE_QTY);

  const doBuy = (itemId: string, qty: number) => async () => {
    const result = await api.buyItem.mutate({ npcId, itemId, qty });
    notify(...reportLines(result.report), `You buy ${nameOf("items", itemId)} x${qty} for ${result.total} ${THEME.currency}.`);
  };

  const doSell = (itemId: string, qty: number) => async () => {
    const result = await api.sellItem.mutate({ npcId, itemId, qty });
    notify(...reportLines(result.report), `You sell ${nameOf("items", itemId)} x${qty} for ${result.total} ${THEME.currency}.`);
  };

  return (
    <>
      <h3>{nameOf("npcs", npcId)}</h3>
      <p>{descOf("npcs", npcId)}</p>
      <button onClick={onLeave}>Leave</button>
      <NpcQuests me={me} npcId={npcId} run={run} notify={notify} />
      <h4>Buy</h4>
      <ul className="slots">
        {sells.map((itemId) => {
          const price = buyPrice(npcId, itemId);
          return (
            <li key={itemId}>
              <div>{nameOf("items", itemId)}</div>
              <div className="level">{price !== null ? `${price} each` : ""}</div>
              <div>
                <button
                  aria-label={`Buy 1 ${nameOf("items", itemId)}`}
                  onClick={() => void run(doBuy(itemId, 1))}
                  disabled={price === null || price > me.credits}
                >
                  Buy 1
                </button>
                <button
                  aria-label={`Buy 10 ${nameOf("items", itemId)}`}
                  onClick={() => void run(doBuy(itemId, 10))}
                  disabled={price === null || price * 10 > me.credits}
                >
                  Buy 10
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <h4>Sell</h4>
      {sellableItems.length === 0 ? (
        <p>You have nothing they want.</p>
      ) : (
        <ul className="slots">
          {sellableItems.map((inv) => {
            const price = sellPrice(npcId, inv.itemId);
            return (
              <li key={inv.itemId}>
                <div>{nameOf("items", inv.itemId)}</div>
                <div className="level">{price !== null ? `${price} each, you have ${inv.qty}` : ""}</div>
                <div>
                  <button
                    aria-label={`Sell 1 ${nameOf("items", inv.itemId)}`}
                    onClick={() => void run(doSell(inv.itemId, 1))}
                  >
                    Sell 1
                  </button>
                  <button
                    aria-label={`Sell all ${nameOf("items", inv.itemId)}`}
                    onClick={() => void run(doSell(inv.itemId, sellAllQty(inv.itemId, inv.qty)))}
                  >
                    Sell all
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
