"""A JupyterLite addon: the loading screen in the colours of the default theme.

The page before the app is up (JupyterLite's loading indicator) is plain
HTML; the extension's CSS comes too late for it. After each build, this adds
a small <style> to the head of every app page (lab, notebooks, tree, ...):
VS Code Dark+ colours, VS Code Light+ ones for a browser that prefers light,
and the dark ones again when JupyterLite knows the stored theme is dark.
The <style> sits between markers and is replaced on every build.

Options (jupyter_lite_config.json, or --ModernizeAddon.loading_text=...):

    {"ModernizeAddon": {"loading_text": "Starting the course...",
                        "loading_logo": "logo.svg"}}
"""

import base64
import html
import json
import re

from jupyterlite_core.addons.base import BaseAddon
from traitlets import Unicode

START = "<!-- jupyter-modernize:loading -->"
END = "<!-- /jupyter-modernize:loading -->"

DARK = dict(bg="#1e1e1e", fg="#cccccc", muted="#858585", p1="#569cd6", p2="#c586c0", p3="#4ec9b0")
LIGHT = dict(bg="#ffffff", fg="#3b3b3b", muted="#6e6e6e", p1="#0070c1", p2="#af00db", p3="#267f99")


def _rules(body, c):
    # `html body...` is one step more specific than JupyterLite's own rules
    return f"""
      {body}, {body} #jupyterlite-loading-indicator {{ background-color: {c["bg"]}; color: {c["fg"]}; }}
      {body} #jupyterlite-moon1 .jupyterlite-planet {{ background-color: {c["p1"]}; }}
      {body} #jupyterlite-moon2 .jupyterlite-planet {{ background-color: {c["p2"]}; }}
      {body} #jupyterlite-moon3 .jupyterlite-planet {{ background-color: {c["p3"]}; }}
      {body} .jupyterlite-loading-indicator-text {{ color: {c["muted"]}; font-size: 13px; }}"""


STYLE = f"""{START}
    <style>{_rules("html body", DARK)}
      @media (prefers-color-scheme: light) {{{_rules("html body", LIGHT)}
      }}{_rules("html body.jp-mod-dark", DARK)}
      #jupyterlite-main-logo img {{ width: 100px; height: auto; }}
    </style>
    {END}"""

# JupyterLite's own text and logo are kept in the page (an attribute, a
# <template>), so a later build without the options gives them back.
TEXT = re.compile(
    r'<div class="jupyterlite-loading-indicator-text"(?: data-mz-original="([^"]*)")?>(.*?)</div>', re.S
)
LOGO = re.compile(r'(<div id="jupyterlite-main-logo">)(.*?)(</div>)', re.S)
ORIGINAL_LOGO = re.compile(r"<template data-mz-original>(.*?)</template>", re.S)
MIME = {".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg"}


def _text(m, text):
    original = html.unescape(m[1]) if m[1] is not None else m[2]
    shown = html.escape(text) if text is not None else original
    return (
        f'<div class="jupyterlite-loading-indicator-text" '
        f'data-mz-original="{html.escape(original)}">{shown}</div>'
    )


def _logo(m, logo):
    found = ORIGINAL_LOGO.search(m[2])
    original = found[1] if found else m[2]
    inner = original if logo is None else f"{logo}<template data-mz-original>{original}</template>"
    return m[1] + inner + m[3]


def patch(page, text=None, logo=None):
    """The page with our style in its head (once), and the text and logo set.

    text: None for JupyterLite's own, "" for none; logo: None for
    JupyterLite's own, else an <img>. Running it again gives the same page.
    """
    page = re.sub(re.escape(START) + r".*?" + re.escape(END) + r"\s*", "", page, flags=re.S)
    page = page.replace("</head>", STYLE + "\n  </head>", 1)
    page = TEXT.sub(lambda m: _text(m, text), page)
    return LOGO.sub(lambda m: _logo(m, logo), page)


class ModernizeAddon(BaseAddon):
    """Theme the loading screen of every app page."""

    __all__ = ["post_build"]

    loading_text = Unicode(
        None,
        allow_none=True,
        help="Text under the logo on the loading screen. Default: the site's "
        "appName, else JupyterLite's own text. An empty string shows no text.",
    ).tag(config=True)

    loading_logo = Unicode(
        None,
        allow_none=True,
        help="An .svg or .png (path relative to the lite dir, where "
        "jupyter_lite_config.json is) shown instead of "
        "the Jupyter logo on the loading screen.",
    ).tag(config=True)

    def post_build(self, manager):
        pages = sorted(manager.output_dir.glob("*/index.html")) + [manager.output_dir / "index.html"]
        for page in pages:
            if page.exists() and "</head>" in page.read_text(encoding="utf-8"):
                yield self.task(
                    name=f"patch:{page.parent.name if page.parent != manager.output_dir else 'root'}",
                    doc=f"theme the loading screen of {page}",
                    actions=[(self.patch_page, [page])],
                    uptodate=[lambda: False],
                )

    def text(self):
        if self.loading_text is not None:
            return self.loading_text
        config = self.manager.output_dir / "jupyter-lite.json"
        if config.exists():
            name = json.loads(config.read_text(encoding="utf-8")).get("jupyter-config-data", {}).get("appName")
            if name:
                return name
        return None

    def logo(self):
        if not self.loading_logo:
            return None
        path = self.manager.lite_dir / self.loading_logo
        data = base64.b64encode(path.read_bytes()).decode()
        mime = MIME.get(path.suffix.lower(), "image/png")
        return f'<img alt="" src="data:{mime};base64,{data}">'

    def patch_page(self, page):
        new = patch(page.read_text(encoding="utf-8"), self.text(), self.logo())
        page.write_text(new, encoding="utf-8")
