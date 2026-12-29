import argparse
import json
from pathlib import Path
import re
import shutil
import frontmatter

ROOT = Path(__file__).resolve().parent.parent
TIR = ROOT / "tir"


def slug(text):
    text = str(text).strip().lower().replace(" ", "-")
    text = re.compile(r"[^\w-]", re.DOTALL).sub("", text)
    text = re.compile(r"[-]+", re.DOTALL).sub("-", text)
    return text


def mdStrip(text):
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    # frontmatter
    text = re.compile(r"\A---[ \t]*\n.*?\n---[ \t]*(?:\n|\Z)", re.DOTALL).sub(
        "", text, count=1
    )
    # footnotes
    text = re.compile(r"(?m)^\[\^[^\]]+\]:[^\n]*(?:\n[ \t]+[^\n]*)*\n?").sub("", text)
    text = re.compile(r"\[\^[^\]]+\]").sub("", text)
    # links
    text = re.compile(r"\[([^\]]*)\]\([^)]*\)").sub(r"\1", text)
    # lists
    text = re.compile(r"(?m)^([ \t]*)-(?=[ \t]|$)").sub(r"\1*", text)
    return text


# parser
parser = argparse.ArgumentParser()
parser.add_argument("--dir", type=str, help="Output directory")
parser.add_argument("--base", type=str, help="Base url, like ~tofutush or something")


def genCharacters(outputPath):
    chsDir = outputPath / "characters"
    chsDir.mkdir(parents=True, exist_ok=True)
    characters = json.loads(
        (ROOT / "_data/characters.json").read_text(encoding="utf-8")
    )
    chPage = f"# Characters\n\n{"\n".join(list(map(lambda ch: f"=> {ch['name'].lower()} {ch['name']}", characters)))}"
    for ch in characters:
        name = ch["name"].lower()
        chdir = chsDir / name
        chdir.mkdir(parents=True, exist_ok=True)
        output = f"# {ch["name"]}\n\n"
        if ch.get("desc"):
            output += ch["desc"] + "\n\n"
        if ch.get("quote"):
            output += "> " + ch["quote"] + "\n\n"
        # backstory here
        backstoryPath = TIR / f"characters/backstory/{ch['name'].lower()}.md"
        if backstoryPath.exists():
            backstory = f"# {ch['name']}'s Backstory\n\n=> ../ Back\n" + mdStrip(
                backstoryPath.read_text(encoding="utf-8")
            )
            (chdir / "backstory/").mkdir(parents=True, exist_ok=True)
            (chdir / "backstory/index.gmi").write_text(backstory, encoding="utf-8")
            output += "=> backstory Backstory\n\n"
        # attrs
        output += "## Info\n\n"
        if ch.get("attr"):
            for k in ch["attr"]:
                output += f"* {k}: {ch['attr'][k]}\n"
        (chdir / "index.gmi").write_text(output, encoding="utf-8")
        # index page link
        chPage += f"=> {name} {ch['name']}\n"
    (chsDir / "index.gmi").write_text(chPage, encoding="utf-8")


def genStories(outputPath, basePath):
    storiesDir = outputPath / "stories"
    storiesDir.mkdir(parents=True, exist_ok=True)
    order = json.loads((ROOT / "_data/stories.json").read_text(encoding="utf-8"))
    storiesPage = "# Stories\n\n"
    storyFiles = {}
    for path in (TIR / "stories").glob("*.md"):
        fm = frontmatter.load(path)
        storyFiles[fm.metadata["title"]] = path
    for name in order:
        if name == "Oneshots":
            continue
        path = storyFiles.get(name)
        s = path.read_text(encoding="utf-8")
        # data
        fm = frontmatter.load(path)
        title = fm.metadata.get("title")
        titleSlug = slug(title)
        chs = fm.metadata.get("chs")
        text = mdStrip(s)
        # add to stories page
        storiesPage += f"=> {titleSlug} {title}\n"
        # actual file
        sDir = storiesDir / titleSlug
        sDir.mkdir(parents=True, exist_ok=True)
        storyPage = f"# {title}\nCast:\n{"\n".join(list(map(lambda ch: f"=> {basePath}/characters/{ch} {ch.capitalize()}", chs)))}\n{text}"
        (sDir / "index.gmi").write_text(storyPage, encoding="utf-8")
    (storiesDir / "index.gmi").write_text(storiesPage, encoding="utf-8")


def genWorld(outputPath):
    pass


if __name__ == "__main__":
    args = parser.parse_args()
    outputDir = args.dir or "."
    basePath = args.base or ""
    outputPath = ROOT / outputDir
    # copy gemini folder over
    shutil.copytree((ROOT / "gemini"), outputPath, dirs_exist_ok=True)
    genCharacters(outputPath)
    genStories(outputPath, basePath)
