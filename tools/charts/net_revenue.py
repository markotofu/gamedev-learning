# Lesson publishing, chart "Where the money from 2,000 copies goes": a 10-dollar game sells 2,000 copies in its
# first year, 600 in a launch week at 20% off, 500 at full price and 900 in sales at half price. Refunds, tax and the
# store's share are named inputs. The same model as the lesson's Python sample, which prints the summary lines below.
# The inputs are an example, not any store's figures.
import json

PRICE = 10.00
SOLD = [(600, 0.20), (500, 0.00), (900, 0.50)]   # (copies, discount)
REFUNDED = 0.05                                  # share of the money paid back to players
TAX = 0.10                                       # share of each payment that is sales tax or VAT
STORE = 0.30                                     # the store's share of what is left

def usd(amount):
    return "$" + format(amount, ",.2f")

copies = sum(n for n, off in SOLD)
full = copies * PRICE
paid = sum(n * PRICE * (1 - off) for n, off in SOLD)
kept = paid * (1 - REFUNDED)
net = kept * (1 - TAX)
developer = net * (1 - STORE)

print(copies, "copies at full price:", usd(full))
print("players paid:   ", usd(paid))
print("after refunds:  ", usd(kept))
print("after tax:      ", usd(net))
print("after the store:", usd(developer), "or", usd(developer / copies), "a copy")

spec = {
    "kind": "bar",
    "x": ["At full price", "After discounts", "After refunds", "After tax", "After the store"],
    "series": [{"name": "Dollars left", "y": [round(v, 2) for v in (full, paid, kept, net, developer)]}],
    "xLabel": "Step", "yLabel": "Dollars left from 2,000 copies",
}
print(json.dumps(spec))
