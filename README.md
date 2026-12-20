# jupyter-modernize

Make JupyterLab 4 and JupyterLite look and feel like VS Code / Sublime Text.
Deliberately opinionated: one package for a site, and it is set up.

- VS Code Dark+ as the theme, and more themes modelled on popular editors
  (below)
- the editor features of
  [jupyter-codemirror-extras](https://github.com/DerThorsten/jupyter-codemirror-extras)
  (indentation guides, highlighted occurrences of the selection, minimap)
- VS Code / Sublime Text keybindings (below)
- a *Clear and Rerun* button in the notebook toolbar
- the look of current editors (below): JetBrains Mono and Inter, flat cells,
  coloured file icons, a command palette at the top, slim scrollbars, tabs
  and status bar, and a loading screen in the theme's colours
- defaults: line numbers, code folding, bracket matching, auto-closing
  brackets, highlighted active line, rectangular selection, autocompletion
  as you type, no confirmation dialog on kernel restart

![notebook](https://raw.githubusercontent.com/DerThorsten/jupyter-modernize/main/screenshots/notebook.png)

```
pip install jupyter-modernize
```

The defaults are only defaults: every one can be changed in
*Settings → Settings Editor*. They replace the defaults of a site's own
`overrides.json` for the same settings.

Demo: https://derthorsten.github.io/jupyter-modernize/lab/index.html?path=demo.ipynb

## Keybindings

In the editor (Ctrl on Linux / Windows, Cmd on macOS):

| Keys                  | Does                           |
| --------------------- | ------------------------------ |
| Ctrl-D                | select next occurrence         |
| Ctrl-Shift-L          | select all occurrences         |
| Alt-Up / Down         | move line up / down            |
| Shift-Alt-Up / Down   | copy line up / down            |
| Ctrl-Shift-K          | delete line                    |
| Ctrl-/                | toggle comment                 |
| Ctrl-L                | select line                    |
| Ctrl-Alt-Up / Down    | add cursor above / below       |

Everywhere:

| Keys          | Does                              |
| ------------- | --------------------------------- |
| Ctrl-Shift-P  | command palette                   |
| Ctrl-P        | open a file by name (quick open)  |
| Ctrl-B        | show / hide the left sidebar      |

They replace JupyterLab's Ctrl-D (delete line), Ctrl-Shift-L (new launcher),
Ctrl-P (print) and, in notebook cells, Alt-Up / Down (input history).

The notebook toolbar gets a *Clear and Rerun* button: clear all outputs,
restart the kernel and run all cells, without asking.
Ctrl-W, Ctrl-N and Ctrl-T belong to the browser and cannot be taken.
Notebook command-mode keys (`a`, `b`, `dd`, ...) are unchanged.

## Themes

**VS Code Dark+** is the default. *Settings → Theme* has:

- **VS Code Dark+** and **VS Code Light+**: colours from the default themes
  of VS Code ([microsoft/vscode](https://github.com/microsoft/vscode),
  `extensions/theme-defaults`, MIT)
- **Monokai**, from
  [jupyter-monokai-theme](https://github.com/DerThorsten/jupyter-monokai-theme)
- **One Dark**: colours from Atom's default dark theme
  ([atom/atom](https://github.com/atom/atom), `packages/one-dark-syntax` and
  `packages/one-dark-ui`, MIT)

Only colour values are taken; their licenses are in
[THIRD_PARTY_LICENSES](THIRD_PARTY_LICENSES).

## Look

Each part can be switched off in *Settings → Settings Editor → Modernize*:

| Setting      | Does                                                                 |
| ------------ | -------------------------------------------------------------------- |
| `fonts`      | JetBrains Mono (with ligatures) for code and outputs, Inter for the interface |
| `flatCells`  | cells without boxes, a thin bar on the active cell, the execution count as a small `12` instead of `[12]:` |
| `fileIcons`  | coloured file icons in the file browser and on tabs (open tabs change after reopening) |
| `slimChrome` | thin scrollbars, close buttons only on the current or hovered tab, a slim status bar |

The command palette opens at the top centre (JupyterLab's own setting
*Command Palette → modal*). The fonts (latin subset, regular and bold) and the
icons ([Material Icon Theme](https://github.com/material-extensions/vscode-material-icon-theme))
are part of the package; their licenses are in
[THIRD_PARTY_LICENSES](THIRD_PARTY_LICENSES).

### Loading screen (JupyterLite)

The page shown while JupyterLite loads comes before any extension, so the
Python package adds a JupyterLite addon: when `jupyter lite build` runs in an
environment with jupyter-modernize installed, it gives that page the colours
of VS Code Dark+ (VS Code Light+ for a browser that prefers light). Without
the addon (the package not installed where the site is built), the page stays
as JupyterLite makes it. Text and logo can be set in the site's
`jupyter_lite_config.json`:

```json
{"ModernizeAddon": {"loading_text": "Starting the course...", "loading_logo": "logo.svg"}}
```

`loading_text` defaults to the site's `appName` (else JupyterLite's own
text), `""` shows none. `loading_logo` is an `.svg` or `.png` next to that
file. Both also work on the command line:
`jupyter lite build --ModernizeAddon.loading_text="..."`.

## Development

```
pixi run build    # builds the labextension and a wheel in dist/
pixi run lite     # builds the JupyterLite demo site in _site/
pixi run watch    # JupyterLab on the source, rebuilt on every change (reload the page)
```

## Release

Bump the version in `package.json` and `pyproject.toml`, then publish a GitHub
release. CI uploads the wheel to PyPI.
