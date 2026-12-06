"use client";
import { Check } from "lucide-react";
import { productColorBackground } from "@/lib/product-colors";
import { rupees, type OrderLine, type Product } from "@/lib/angaadi/model";
import { shopToday } from "@/lib/angaadi/order";

export function DemoProductOptions({ product, selections, choose }: {
  product: Product; selections: OrderLine["selections"]; choose: (id: string, value: string) => void;
}) {
  return <>
    {product.options.map(option => {
      const value = selections[option.id] ?? "";
      return <div key={option.id}>
        <div className="b-size-label">
          <label htmlFor={option.kind === "select" ? undefined : `demo-${option.id}`}>
            {option.label}{option.required ? "" : " (optional)"}{option.kind === "select" && value ? <strong> {value}</strong> : null}
          </label>
        </div>
        {option.kind === "select" ? <div className={option.id === "colour" ? "b-colors" : "b-detail-sizes"}>
          {option.choices.map(choice => (
            <button key={choice.value} type="button" disabled={choice.stock === 0}
              aria-label={`${option.label} ${choice.value}`} aria-pressed={value === choice.value}
              className={value === choice.value ? "selected" : ""} onClick={() => choose(option.id, choice.value)}
              style={option.id === "colour" ? { background: productColorBackground(choice.value) } : undefined}>
              {option.id === "colour" ? (value === choice.value ? <Check size={14} /> : null)
                : <>{choice.value}{choice.extra ? ` +${rupees.format(choice.extra)}` : ""}</>}
            </button>
          ))}
        </div> : <div className="b-delivery-fields">
          <label><input id={`demo-${option.id}`} type={option.kind} maxLength={90} value={value}
            min={option.kind === "date" ? shopToday() : undefined}
            onChange={event => choose(option.id, event.target.value)} /></label>
        </div>}
      </div>;
    })}
    <p className="b-stock-message">{product.stock ? `● ${product.stock} available — confirm final availability with the store` : "Currently out of stock."}</p>
  </>;
}
