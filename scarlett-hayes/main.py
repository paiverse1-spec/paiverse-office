#!/usr/bin/env python3
"""Scarlett Hayes CEO Core — foundation scaffold (no live AI calls yet)."""
from __future__ import annotations

import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CONFIG_PATH = ROOT / "config.json"


def load_config() -> dict:
    with CONFIG_PATH.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def status() -> int:
    config = load_config()
    identity = config["identity"]
    governance = config["governance"]
    intelligence = config["intelligence"]

    print(f'{identity["name"]} — {identity["title"]}')
    print(f'Organization : {identity["organization"]}')
    print(f'Mode         : {identity["mode"]}')
    print(f'Version      : {identity["version"]}')
    print(f'Owner        : {governance["owner"]}')
    print(f'Final owner authority: {governance["owner_has_final_authority"]}')
    print(f'Default provider: {intelligence["default_provider"]}')
    print(f'Enabled providers: {", ".join(intelligence["providers_enabled"]) or "none"}')
    print("Runtime      : foundation scaffold; no AI provider connected")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Scarlett Hayes CEO Core")
    parser.add_argument("command", choices=["status"], help="Command to run")
    args = parser.parse_args()

    if args.command == "status":
        return status()
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
