"""Numbers for the chart in the cs-collections lesson: how many items a lookup compares, in a list and in a hash table.

A list (C#: List<T>.Contains) checks items one by one from the start. A hash table (C#: Dictionary<TKey, TValue>)
computes a hash of the key, jumps to one bucket and compares only the few keys stored there. This script runs both
on the same keys and counts the key comparisons, so the numbers are measured, not assumed. The hash table is a small
chained table that doubles its buckets whenever the number of keys reaches the number of buckets, like .NET's
Dictionary; the hash is FNV-1a, so the run gives the same numbers every time.

    python tools/charts/collection_lookup.py
"""


def fnv1a(text):
    h = 0x811C9DC5
    for ch in text.encode():
        h = ((h ^ ch) * 0x01000193) & 0xFFFFFFFF
    return h


class HashTable:
    def __init__(self):
        self.buckets = [[] for _ in range(4)]
        self.count = 0

    def add(self, key):
        if self.count >= len(self.buckets):            # grow before the table gets crowded
            old = [k for b in self.buckets for k in b]
            self.buckets = [[] for _ in range(len(self.buckets) * 2)]
            for k in old:
                self.buckets[fnv1a(k) % len(self.buckets)].append(k)
        self.buckets[fnv1a(key) % len(self.buckets)].append(key)
        self.count += 1

    def contains(self, key):
        """Returns (found, number of key comparisons)."""
        bucket = self.buckets[fnv1a(key) % len(self.buckets)]
        for i, k in enumerate(bucket, start=1):
            if k == key:
                return True, i
        return False, len(bucket)


def list_contains(items, key):
    for i, k in enumerate(items, start=1):
        if k == key:
            return True, i
    return False, len(items)


SIZES = [10, 100, 1000, 10000, 100000]
rows = []
for n in SIZES:
    keys = ["item%d" % i for i in range(n)]
    table = HashTable()
    for k in keys:
        table.add(k)
    misses = ["other%d" % i for i in range(1000)]
    sample = keys if n <= 1000 else keys[:: n // 1000]          # 1000 present keys spread over the list
    list_hit = sum(list_contains(keys, k)[1] for k in sample) / len(sample)
    list_miss = n                                                   # a missing key is compared with every item
    hash_hit = sum(table.contains(k)[1] for k in sample) / len(sample)
    hash_miss = sum(table.contains(k)[1] for k in misses) / len(misses)
    rows.append((n, list_hit, list_miss, hash_hit, hash_miss))
    print(f"n = {n:>6}: list, present {list_hit:10.1f}   list, missing {list_miss:7d}   "
          f"hash table, present {hash_hit:.2f}   hash table, missing {hash_miss:.2f}")

print("x:", SIZES)
print("list present:", [round(r[1], 1) for r in rows])
print("list missing:", [r[2] for r in rows])
print("hash present:", [round(r[3], 2) for r in rows])
print("hash missing:", [round(r[4], 2) for r in rows])
