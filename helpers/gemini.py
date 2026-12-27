import argparse
import json
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parent.parent
TIR = ROOT / "tir"


def mdStrip(text):
    # text = text.replace("\r\n", "\n").replace("\r", "\n")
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
    characters_dir = outputPath / "characters"
    characters_dir.mkdir(parents=True, exist_ok=True)
    # index page
    chPage = """# Characters

=> minor.gmi Minor characters
=> tag Tags


"""
    data_file = ROOT / "_data" / "characters.json"
    with data_file.open("r", encoding="utf-8") as file:
        characters = json.load(file)
        for ch in characters:
            name = ch["name"].lower()
            output = "# " + ch["name"]
            chdir = characters_dir / name
            chdir.mkdir(parents=True, exist_ok=True)
            (chdir / "index.gmi").write_text(output, encoding="utf-8")
            # backstories
            backstoryPath = (
                TIR / "characters" / "backstory" / f"{ch['name'].lower()}.md"
            )
            if backstoryPath.exists():
                backstory = f"# {ch['name']}'s Backstory\n\n" + mdStrip(
                    backstoryPath.read_text(encoding="utf-8")
                )
                (chdir / "backstory/").mkdir(parents=True, exist_ok=True)
                (chdir / "backstory/index.gmi").write_text(backstory, encoding="utf-8")
            # index page link
            chPage += f"=> {name} {ch['name']}\n"
    (characters_dir / "index.gmi").write_text(chPage, encoding="utf-8")


if __name__ == "__main__":
    args = parser.parse_args()
    outputDir = args.dir or "."
    basePath = args.base or ""
    outputPath = ROOT / outputDir
    # copy gemini folder over
    shutil.copytree((ROOT / "gemini"), outputPath, dirs_exist_ok=True)
    genCharacters(outputPath)
