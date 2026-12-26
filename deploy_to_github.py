#!/usr/bin/env python3
"""
Creates (if needed) a GitHub repository, uploads index.html and README.md,
and enables GitHub Pages on main / root.

Usage:
    GITHUB_TOKEN=ghp_xxx python3 deploy_to_github.py <repo-name> [owner]
"""

import os
import sys
import json
import base64
import time
import hashlib
import urllib.request
import urllib.parse
import urllib.error


def make_request(url, method="GET", data=None, token=None, retries=3):
    headers = {
        "User-Agent": "Local-Electronics-Prototype-Deployer",
        "Accept": "application/vnd.github+json",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"

    body = None
    if data is not None:
        body = json.dumps(data).encode("utf-8")
        headers["Content-Type"] = "application/json"

    for attempt in range(retries):
        req = urllib.request.Request(url, data=body, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req) as resp:
                raw = resp.read().decode("utf-8")
                return json.loads(raw) if raw else {}
        except urllib.error.HTTPError as e:
            if e.code in (500, 502, 503, 504) and attempt < retries - 1:
                time.sleep(2)
                continue
            err_msg = e.read().decode("utf-8", errors="replace")
            raise RuntimeError(f"HTTP {e.code} for {method} {url}: {err_msg}")


def deploy(token, repo, owner):
    project_dir = os.path.dirname(os.path.abspath(__file__))

    # Ensure repository exists
    repo_url = f"https://api.github.com/repos/{owner}/{repo}"
    try:
        make_request(repo_url, method="GET", token=token)
        print(f"Found existing repo: https://github.com/{owner}/{repo}")
    except RuntimeError as e:
        if "HTTP 404" in str(e):
            print(f"Creating public repo: {owner}/{repo}...")
            make_request(
                "https://api.github.com/user/repos",
                method="POST",
                data={
                    "name": repo,
                    "description": "Fair, anti-price-war hyperlocal electronics marketplace — customer-facing prototype",
                    "private": False,
                    "auto_init": True,
                },
                token=token,
            )
            time.sleep(2)
        else:
            raise

    files_to_upload = [
        "index.html",
        "merchant-portal.html",
        "phones-data.js",
        "shops-data.js",
        "README.md",
    ]
    videos_dir = os.path.join(project_dir, "videos")
    if os.path.isdir(videos_dir):
        for vf in sorted(os.listdir(videos_dir)):
            if vf.lower().endswith((".mp4", ".webm", ".jpg", ".jpeg", ".png", ".webp")):
                files_to_upload.append(f"videos/{vf}")

    for filename in files_to_upload:
        full_path = os.path.join(project_dir, filename)
        if not os.path.isfile(full_path):
            print(f"Skipped missing: {filename}")
            continue
        with open(full_path, "rb") as f:
            content_bytes = f.read()

        b64 = base64.b64encode(content_bytes).decode("ascii")
        local_sha = hashlib.sha1(f"blob {len(content_bytes)}\0".encode("ascii") + content_bytes).hexdigest()
        file_url = f"https://api.github.com/repos/{owner}/{repo}/contents/{urllib.parse.quote(filename)}"

        existing_sha = None
        try:
            res = make_request(file_url, method="GET", token=token)
            existing_sha = res.get("sha")
        except RuntimeError:
            pass

        if existing_sha == local_sha:
            print(f"Unchanged: {filename}")
            continue

        payload = {
            "message": f"Publish {filename}",
            "content": b64,
            "branch": "main",
        }
        if existing_sha:
            payload["sha"] = existing_sha

        make_request(file_url, method="PUT", data=payload, token=token)
        print(f"Uploaded: {filename}")
        time.sleep(0.5)

    # Enable GitHub Pages
    pages_url = f"https://api.github.com/repos/{owner}/{repo}/pages"
    try:
        res = make_request(pages_url, method="POST", data={"source": {"branch": "main", "path": "/"}}, token=token)
        print(f"GitHub Pages enabled: {res.get('html_url')}")
    except RuntimeError as e:
        print(f"GitHub Pages note: {e}")

    try:
        info = make_request(pages_url, method="GET", token=token)
        print(f"Live URL: {info.get('html_url')} (status: {info.get('status')})")
    except RuntimeError as e:
        print(f"Status check note: {e}")


if __name__ == "__main__":
    token = os.environ.get("GITHUB_TOKEN", "").strip()
    if not token:
        print("Error: set GITHUB_TOKEN environment variable.")
        sys.exit(1)
    repo_name = sys.argv[1].strip() if len(sys.argv) > 1 else "local-electronics-prototype"
    repo_owner = sys.argv[2].strip() if len(sys.argv) > 2 else "jayeshpariharr"
    deploy(token, repo_name, repo_owner)
