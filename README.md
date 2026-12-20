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
- a more compact layout: flat tabs, thinner toolbars, cells without boxes
  (colours come from the theme)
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

## Development

```
pixi run build    # builds the labextension and a wheel in dist/
pixi run lite     # builds the JupyterLite demo site in _site/
pixi run watch    # JupyterLab on the source, rebuilt on every change (reload the page)
```

## Release

Bump the version in `package.json` and `pyproject.toml`, then publish a GitHub
release. CI uploads the wheel to PyPI.
