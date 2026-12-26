import argparse
import json
import os

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# parser
parser = argparse.ArgumentParser()
parser.add_argument("--dir", type=str, help="Output directory")
parser.add_argument("--base", type=str, help="Base url, like ~tofutush or something")


def genCharacters(outputPath):
    os.makedirs(os.path.join(outputPath, "characters"), exist_ok=True)
    # index page
    chPage = """# Characters

=> minor.gmi Minor characters
=> tag Tags


"""
    with open(
        os.path.join(ROOT, "_data/characters.json"), "r", encoding="utf-8"
    ) as file:
        file = json.load(file)
        for ch in file:
            output = "# " + ch["name"]
            with open(
                os.path.join(outputPath, f"characters/{ch["name"].lower()}/index.gmi"),
                "w",
                encoding="utf-8",
            ) as outputFile:
                outputFile.write(output)
            # index page
            chPage += f"=> {ch['name'].lower()}.gmi {ch['name']}\n"
    with open(
        os.path.join(outputPath, "characters/index.gmi"), "w", encoding="utf-8"
    ) as indexFile:
        indexFile.write(chPage)


if __name__ == "__main__":
    args = parser.parse_args()
    outputDir = args.dir or "."
    basePath = args.base or ""
    outputPath = os.path.join(ROOT, outputDir)
    genCharacters(outputPath)
