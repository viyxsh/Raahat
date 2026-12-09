"""Fill Table IV of the paper from your own labeled messages.

Put this file in the root of the Raahat repo (next to the classifier/ folder) and run:

    python evaluate_classifier.py labeled.csv

labeled.csv needs these columns (header row required):
    text, category_a, category_b, category_final
category_a and category_b are the two annotators' labels. category_final is the agreed
label after they discuss disagreements. Labels: medical, water, shelter, other.
(An optional urgency_final column gets the same report for urgency.)
"""
import csv
import sys
from collections import Counter

from classifier import analyze

CATS = ["medical", "water", "shelter", "other"]
URG = ["low", "medium", "high", "critical"]


def cohen_kappa(a, b):
    n = len(a)
    po = sum(x == y for x, y in zip(a, b)) / n
    ca, cb = Counter(a), Counter(b)
    pe = sum(ca[k] * cb[k] for k in set(ca) | set(cb)) / (n * n)
    return (po - pe) / (1 - pe) if pe != 1 else 1.0


def report(gold, pred, labels, name):
    n = len(gold)
    print(f"\n{name}  (n = {n})")
    print(f"{'label':10} {'precision':>9} {'recall':>7} {'f1':>6} {'support':>8}")
    wf1 = 0.0
    for lab in labels:
        tp = sum(g == lab and p == lab for g, p in zip(gold, pred))
        fp = sum(g != lab and p == lab for g, p in zip(gold, pred))
        fn = sum(g == lab and p != lab for g, p in zip(gold, pred))
        prec = tp / (tp + fp) if tp + fp else 0.0
        rec = tp / (tp + fn) if tp + fn else 0.0
        f1 = 2 * prec * rec / (prec + rec) if prec + rec else 0.0
        sup = tp + fn
        wf1 += f1 * sup / n
        print(f"{lab:10} {prec:9.3f} {rec:7.3f} {f1:6.3f} {sup:8d}")
    print(f"{'weighted':10} {'':9} {'':7} {wf1:6.3f} {n:8d}")
    print("\nconfusion matrix (rows = gold, columns = predicted)")
    print(" " * 10 + "".join(f"{l:>9}" for l in labels))
    for g in labels:
        print(f"{g:10}" + "".join(f"{sum(a == g and b == p for a, b in zip(gold, pred)):9d}" for p in labels))


def main(path):
    with open(path, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    print(f"{len(rows)} messages")
    if rows and "category_a" in rows[0] and "category_b" in rows[0]:
        k = cohen_kappa([r["category_a"] for r in rows], [r["category_b"] for r in rows])
        print(f"Cohen's kappa between annotators (category): {k:.3f}")
    preds = [analyze(r["text"]) for r in rows]
    report([r["category_final"] for r in rows], [p["category"] for p in preds], CATS, "Category")
    if "urgency_final" in rows[0]:
        report([r["urgency_final"] for r in rows], [p["urgency"] for p in preds], URG, "Urgency")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
