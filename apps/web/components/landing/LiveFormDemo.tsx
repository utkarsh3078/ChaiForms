"use client";

import { useId, useState, type FormEvent } from "react";
import { Link2 } from "lucide-react";
import { cn } from "~/lib/utils";

type Order = { id: number; name: string; cups: string; adrak: boolean; fresh?: boolean };

const SEED_ORDERS: Order[] = [
  { id: 3, name: "Meera", cups: "3", adrak: true },
  { id: 2, name: "Kabir", cups: "1", adrak: false },
  { id: 1, name: "Ananya", cups: "2", adrak: true },
];

const VISIBLE_ROWS = 4;

/**
 * A client-only imitation of a public ChaiForms form and the dashboard's responses table.
 * Controls mirror the real public form: Text and Number are plain inputs, Yes / No is a checkbox,
 * and nothing is required (the real form doesn't enforce required fields either).
 */
export function LiveFormDemo() {
  const baseId = useId();
  const [name, setName] = useState("");
  const [cups, setCups] = useState("");
  const [adrak, setAdrak] = useState(false);
  const [orders, setOrders] = useState<Order[]>(SEED_ORDERS);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setOrders((current) => [
      { id: Date.now(), name: name.trim().slice(0, 24), cups: cups.trim(), adrak, fresh: true },
      ...current.map((order) => ({ ...order, fresh: false })),
    ]);
    setName("");
    setCups("");
    setAdrak(false);
  };

  const inputClass =
    "w-full rounded-xl border border-milk-deep bg-[#fbf6ef] px-3.5 py-2.5 text-[15px] text-decoction placeholder:text-milk-ink/60 outline-none transition-colors focus-visible:border-decoction focus-visible:ring-2 focus-visible:ring-decoction/20";

  return (
    <div className="relative">
      <div className="mb-3 flex items-center gap-2 text-sm text-steam">
        <Link2 className="size-4 shrink-0" aria-hidden />
        <span className="truncate">/form/3f9c1b2e-7d4a-4c6e-9b1f-2a8d5e6c0f47</span>
      </div>

      <form
        onSubmit={handleSubmit}
        aria-labelledby={`${baseId}-title`}
        className="relative z-10 rounded-[28px] bg-milk p-6 [color-scheme:light] text-decoction shadow-[0_40px_80px_-40px_rgba(0,0,0,0.75)] sm:p-8"
      >
        <h2
          id={`${baseId}-title`}
          className="font-display text-[1.75rem] leading-tight font-bold tracking-[-0.02em]"
        >
          Friday chai run
        </h2>
        <p className="mt-1.5 max-w-[42ch] text-[15px] leading-relaxed text-milk-ink">
          Tell us your order and we&apos;ll bring it up from the stall downstairs.
        </p>

        <div className="mt-6 space-y-5">
          <div>
            <label htmlFor={`${baseId}-name`} className="mb-1.5 block text-sm font-medium">
              Your name
            </label>
            <input
              id={`${baseId}-name`}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Type your name"
              autoComplete="off"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-[minmax(0,7rem)_1fr] gap-4">
            <div>
              <label htmlFor={`${baseId}-cups`} className="mb-1.5 block text-sm font-medium">
                Cups
              </label>
              <input
                id={`${baseId}-cups`}
                type="number"
                inputMode="numeric"
                value={cups}
                onChange={(event) => setCups(event.target.value)}
                placeholder="1"
                className={cn(inputClass, "tabular-nums")}
              />
            </div>

            <div>
              <span id={`${baseId}-adrak`} className="mb-1.5 block text-sm font-medium">
                Extra adrak?
              </span>
              <label className="flex h-[46px] cursor-pointer items-center gap-3 rounded-xl border border-milk-deep bg-[#fbf6ef] px-3.5 focus-within:border-decoction focus-within:ring-2 focus-within:ring-decoction/20">
                <input
                  type="checkbox"
                  checked={adrak}
                  onChange={(event) => setAdrak(event.target.checked)}
                  aria-labelledby={`${baseId}-adrak`}
                  className="size-4 accent-[#2b1b12] outline-none"
                />
                <span className="text-[15px] text-milk-ink">{adrak ? "Yes" : "No"}</span>
              </label>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="mt-7 w-full rounded-xl bg-decoction px-5 py-3 text-[15px] font-medium text-milk outline-none transition-colors hover:bg-kulhad focus-visible:ring-2 focus-visible:ring-decoction focus-visible:ring-offset-2 focus-visible:ring-offset-milk"
        >
          Send order
        </button>
      </form>

      <section
        aria-labelledby={`${baseId}-responses`}
        className="relative mx-3 -mt-6 rounded-b-[22px] border border-t-0 border-kulhad-line bg-kulhad px-5 pt-10 pb-4 sm:mx-6 sm:px-6"
      >
        <div className="flex items-baseline justify-between">
          <h3 id={`${baseId}-responses`} className="text-sm font-medium text-milk">
            Responses
          </h3>
          <p className="text-sm text-steam tabular-nums" aria-live="polite">
            {orders.length} so far
          </p>
        </div>
        <table className="mt-3 w-full text-left text-sm">
          <thead className="text-steam">
            <tr className="border-b border-kulhad-line">
              <th scope="col" className="py-2 font-normal">
                Your name
              </th>
              <th scope="col" className="py-2 text-right font-normal">
                Cups
              </th>
              <th scope="col" className="py-2 text-right font-normal">
                Extra adrak?
              </th>
            </tr>
          </thead>
          <tbody className="text-milk">
            {orders.slice(0, VISIBLE_ROWS).map((order) => (
              <tr
                key={order.id}
                className={cn(
                  "border-b border-kulhad-line/60 last:border-0",
                  order.fresh && "animate-pour-in",
                )}
              >
                <td className={cn("max-w-0 truncate py-2.5 pr-3", !order.name && "text-steam")}>
                  {order.name || "No answer"}
                </td>
                <td className={cn("py-2.5 text-right tabular-nums", !order.cups && "text-steam")}>
                  {order.cups || "–"}
                </td>
                <td className="py-2.5 text-right">{order.adrak ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <p className="mt-4 px-3 text-sm text-steam sm:px-6">
        Try it. Send an order and it&apos;s added to the table, like the responses table for each
        form in your dashboard.
      </p>
    </div>
  );
}
