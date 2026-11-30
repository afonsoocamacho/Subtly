"""Check generated documentation links and basic accessibility requirements."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import sys


ROOT = Path(__file__).resolve().parents[1] / "docs"
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}


class PageAudit(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.references = []
        self.aria_references = []
        self.errors = []
        self.lang = None
        self.h1_count = 0
        self.main_count = 0
        self.labels_for = set()
        self.labels_wrapped = 0
        self.controls = []
        self.stack = []
        self.active_button = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "html":
            self.lang = attrs.get("lang")
        if tag in {"main"}:
            self.main_count += 1
        if tag == "h1":
            self.h1_count += 1
        if attrs.get("id"):
            if attrs["id"] in self.ids:
                self.errors.append(f'duplicate id: {attrs["id"]}')
            self.ids.add(attrs["id"])
        for attribute in ["aria-controls", "aria-describedby", "aria-labelledby"]:
            self.aria_references.extend(attrs.get(attribute, "").split())
        if tag in {"a", "link", "script"}:
            ref = attrs.get("href") or attrs.get("src")
            if ref:
                self.references.append(ref)
        if tag == "label":
            if attrs.get("for"):
                self.labels_for.add(attrs["for"])
            self.labels_wrapped += 1
        if tag in {"input", "select", "textarea"}:
            typ = attrs.get("type", "").lower()
            if not (tag == "input" and typ in {"hidden", "submit", "button", "reset", "image"}):
                self.controls.append((attrs.get("id"), attrs.get("aria-label"), attrs.get("aria-labelledby"), self.labels_wrapped > 0))
        if tag == "img" and "alt" not in attrs:
            self.errors.append("image missing alt text")
        if tag == "button":
            self.active_button = {"attrs": attrs, "text": ""}
        if tag not in VOID:
            self.stack.append((tag, attrs))

    def handle_endtag(self, tag):
        if tag == "label" and self.labels_wrapped:
            self.labels_wrapped -= 1
        if tag == "button" and self.active_button is not None:
            attrs = self.active_button["attrs"]
            if not (attrs.get("aria-label") or attrs.get("aria-labelledby") or attrs.get("title") or self.active_button["text"].strip()):
                self.errors.append("button has no accessible name")
            self.active_button = None
        for index in range(len(self.stack) - 1, -1, -1):
            if self.stack[index][0] == tag:
                self.stack = self.stack[:index]
                break

    def handle_data(self, data):
        if self.active_button is not None:
            self.active_button["text"] += data


def audit(path):
    page = PageAudit()
    page.feed(path.read_text(encoding="utf-8"))
    if not page.lang:
        page.errors.append("missing html lang")
    if page.h1_count != 1:
        page.errors.append(f"expected one h1, found {page.h1_count}")
    if page.main_count != 1:
        page.errors.append(f"expected one main landmark, found {page.main_count}")
    for identifier in page.aria_references:
        if identifier not in page.ids:
            page.errors.append(f"ARIA reference has no target: {identifier}")
    for identifier, label, labelledby, wrapped in page.controls:
        if not (label or labelledby or wrapped or (identifier and identifier in page.labels_for)):
            page.errors.append(f"form control lacks a label: {identifier or '<no id>'}")
    for ref in page.references:
        if ref.startswith(("#", "data:")):
            if ref.startswith("#") and ref[1:] not in page.ids:
                page.errors.append(f"broken fragment: {ref}")
            continue
        parsed = urlsplit(ref)
        if parsed.scheme or ref.startswith("//"):
            continue
        target = (ROOT / unquote(parsed.path)).resolve() if parsed.path else path.resolve()
        try:
            target.relative_to(ROOT.resolve())
        except ValueError:
            page.errors.append(f"local reference escapes docs/: {ref}")
            continue
        if not target.is_file():
            page.errors.append(f"broken local reference: {ref}")
        elif parsed.fragment:
            linked = PageAudit()
            linked.feed(target.read_text(encoding="utf-8"))
            if unquote(parsed.fragment) not in linked.ids:
                page.errors.append(f"broken fragment: {ref}")
    return page.errors


files = sorted(ROOT.glob("*.html"))
errors = [(path, err) for path in files for err in audit(path)]
if errors:
    for path, error in errors:
        print(f"{path.relative_to(ROOT)}: {error}")
    sys.exit(1)
print(f"Validated {len(files)} documentation pages: links, fragments, unique IDs, ARIA targets, language, headings, landmarks, image alternatives and form labels pass.")
