"""Run with Python 3.9+. No network, no external packages."""
from pathlib import Path
from hashlib import sha256
import argparse, json, re, tarfile, zipfile
from io import BytesIO
base = Path(__file__).resolve().parent
def check(ok, why):
    if not ok:
        raise ValueError(why)

def load(name):
    return (base / name).read_bytes()

def digest(data):
    return sha256(data).hexdigest()

def main():
    cli = argparse.ArgumentParser()
    cli.add_argument("--extract", type=Path, help="write the archive to a new directory")
    cli.add_argument("--build", type=Path, help="build a new standalone HTML from src/book.html.in")
    args = cli.parse_args()
    release = load("index.html")
    rows = json.loads(load("versions.json"))
    check(digest(release) == rows[-1]["sha256"], "Wrong V27 base")
    template = load("src/book.html.in")
    for item in re.findall(rb"[0-9A-Za-z+/=]{5000,}", release):
        key = b"@@V27_RESOURCE_%d@@" % len(item)
        check(template.count(key) == 1, "Resource marker missing or duplicated")
        template = template.replace(key, item)
    if args.build:
        with args.build.open("xb") as f:
            f.write(template)
        print("Build:", args.build, digest(template))
        return
    check(release == template, "V27 rebuild differs")
    expected = {}
    for line in load("history.sha256").decode().splitlines():
        h, name = line.split("  ", 1)
        expected[name] = h
    raw = (load("history.tar.xz") if (base/"history.tar.xz").exists() else
           b"".join(f.read_bytes() for f in sorted(base.glob("history.tar.xz.part*"))))
    check(digest(raw) == load("archive.sha256").decode().split()[0], "History checksum mismatch")
    files = {}
    with tarfile.open(fileobj=BytesIO(raw), mode="r:xz") as t:
        for item in t:
            name = item.name
            check(item.isfile() and name in expected and name not in files, "Unexpected archive entry")
            check(all(re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_.-]*", part) for part in name.split("/")), "Unsafe path")
            data = t.extractfile(item).read()
            check(digest(data) == expected[name], name)
            files[name] = data
    check(files.keys() == expected.keys(), "Archive is incomplete")
    for row in rows:
        data = release if row["path"] == "index.html" else files[row["path"]]
        check(len(data) == row["bytes"] and digest(data) == row["sha256"], row["stage"])
    print("Verified", len(rows), "versions,", len(files), "archived files. V27 rebuild is byte-identical.")
    if args.extract:
        root = args.extract.resolve()
        root.mkdir(parents=True, exist_ok=False)
        for name, data in files.items():
            dest = root/name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
        for n in [26, 27]:
            (root/"dev"/f"v{n}"/f"v{n}.html").write_bytes(release if n==27 else files["versions/v26.html"])
        with zipfile.ZipFile(root/"HeSuoJian27.zip", "x", zipfile.ZIP_DEFLATED) as out:
            out.writestr("index.html", release)
        print("Restored to", root)

if __name__ == "__main__":
    main()
