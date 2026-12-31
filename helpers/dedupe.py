import argparse
import json
import os
from collections import defaultdict

GALLERY_PATH = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "_data/gallery imgs.json",
)

UNIQUE_KINDS = {"thumb", "profile", "soul", "fullbody", "pagedoll", "ref", "rel"}


def load_gallery(path=GALLERY_PATH):
    with open(path, "r", encoding="utf-8", newline="") as file:
        return json.load(file)


def save_gallery(gallery, path=GALLERY_PATH, crlf=True):
    text = json.dumps(gallery, indent=2, ensure_ascii=False)
    if crlf:
        text = text.replace("\n", "\r\n")
    with open(path, "w", encoding="utf-8", newline="") as file:
        file.write(text)


def dedupe_kinds(gallery):
    groups = defaultdict(list)
    for index, item in enumerate(gallery):
        kind = item.get("kind")
        if kind not in UNIQUE_KINDS:
            continue
        ch = item.get("ch")
        if not ch:
            continue
        key = (kind, tuple(sorted(c.lower() for c in ch)))
        groups[key].append((item.get("date", ""), index, item))

    removed = []
    for (kind, ch), entries in groups.items():
        if len(entries) < 2:
            continue
        entries.sort(key=lambda entry: (entry[0], entry[1]))
        for date, _, item in entries[:-1]:
            removed.append((kind, ch, item["name"], date, entries[-1][2]["name"]))
            del item["kind"]
    return removed


def main():
    parser = argparse.ArgumentParser(
        description="Remove kind from older duplicate gallery images."
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Print what would be removed without writing the file.",
    )
    args = parser.parse_args()

    with open(GALLERY_PATH, "rb") as file:
        raw = file.read()
    crlf = b"\r\n" in raw
    gallery = json.loads(raw)

    removed = dedupe_kinds(gallery)
    for kind, ch, name, date, kept in removed:
        chars = ", ".join(ch)
        print(f'removed kind "{kind}" from "{name}" ({date}, {chars}); kept "{kept}"')

    if not removed:
        print("No duplicate gallery kinds found.")
        return
    if args.dry_run:
        print(f"{len(removed)} kind(s) would be removed.")
        return

    save_gallery(gallery, crlf=crlf)
    print(f"Removed {len(removed)} duplicate kind(s).")


if __name__ == "__main__":
    main()
