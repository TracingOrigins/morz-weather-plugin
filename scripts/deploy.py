#!/usr/bin/env python3
"""把 manifest.json、main.js、styles.css 复制到 Morz 插件目录。"""
import json
import shutil
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent


def plugins_path():
    env = ROOT / ".env"
    if not env.exists():
        return ""
    for line in env.read_text(encoding="utf-8").splitlines():
        if line.strip().startswith("MORZ_PLUGINS_PATH="):
            return line.split("=", 1)[1].strip().strip('"\'')
    return ""


def main():
    base = plugins_path()
    if not base:
        print("错误：请在 .env 中设置 MORZ_PLUGINS_PATH")
        return 1

    plugin_id = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))["id"]
    target = (ROOT / base / plugin_id).resolve()
    target.mkdir(parents=True, exist_ok=True)

    for name in ("manifest.json", "main.js", "styles.css"):
        shutil.copy2(ROOT / name, target / name)

    print(f"部署完成：{target}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
