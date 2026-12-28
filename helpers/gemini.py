import argparse
import json
from pathlib import Path
import re
import shutil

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
    # index page
    chPage = """# Characters

=> minor.gmi Minor characters
=> tags Tags

"""
    tags = {}
    with (ROOT / "_data/characters.json").open("r", encoding="utf-8") as file:
        characters = json.load(file)
        for ch in characters:
            # tags
            if "tags" in ch:
                for t in ch["tags"]:
                    tags[t] = tags.get(t, 0) + 1
            name = ch["name"].lower()
            output = "# " + ch["name"]
            chdir = chsDir / name
            chdir.mkdir(parents=True, exist_ok=True)
            (chdir / "index.gmi").write_text(output, encoding="utf-8")
            # backstories
            backstoryPath = TIR / f"characters/backstory/{ch['name'].lower()}.md"
            if backstoryPath.exists():
                backstory = f"# {ch['name']}'s Backstory\n" + mdStrip(
                    backstoryPath.read_text(encoding="utf-8")
                )
                (chdir / "backstory/").mkdir(parents=True, exist_ok=True)
                (chdir / "backstory/index.gmi").write_text(backstory, encoding="utf-8")
            # index page link
            chPage += f"=> {name} {ch['name']}\n"
        # tag page
        tagPage = """# Tags

=> ../ Back to characters

"""
        (chsDir / "tags").mkdir(parents=True, exist_ok=True)
        tagKeys = list(tags.keys())
        tagKeys.sort()
        for t in tagKeys:
            tagPage += (
                f"=>{slug(t)} {t} ({tags[t]} character{"" if tags[t]==1 else "s"})\n"
            )
            tagDir = chsDir / "tags" / slug(t)
            tagDir.mkdir(parents=True, exist_ok=True)
            tagPageContent = f"""#{t} Characters

=> ../ Back to tags

"""
            for ch in characters:
                if "tags" in ch and t in ch["tags"]:
                    tagPageContent += f"=> ../../{ch['name'].lower()} {ch['name']}\n"
            (tagDir / "index.gmi").write_text(tagPageContent, encoding="utf-8")
        (chsDir / "tags/index.gmi").write_text(tagPage, encoding="utf-8")
    (chsDir / "index.gmi").write_text(chPage, encoding="utf-8")


if __name__ == "__main__":
    args = parser.parse_args()
    outputDir = args.dir or "."
    basePath = args.base or ""
    outputPath = ROOT / outputDir
    # copy gemini folder over
    shutil.copytree((ROOT / "gemini"), outputPath, dirs_exist_ok=True)
    genCharacters(outputPath)
