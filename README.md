# jupyter-modernize

Make JupyterLab 4 and JupyterLite look and feel like VS Code / Sublime Text.
Deliberately opinionated: one package for a site, and it is set up.

- the [Monokai](https://github.com/DerThorsten/jupyter-monokai-theme) theme,
  and three more themes modelled on popular editors (below)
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

Monokai is the default. *Settings → Theme* also has:

- **VS Code Dark+** and **VS Code Light+**: colours from the default themes
  of VS Code ([microsoft/vscode](https://github.com/microsoft/vscode),
  `extensions/theme-defaults`, MIT)
- **One Dark**: colours from Atom's default dark theme
  ([atom/atom](https://github.com/atom/atom), `packages/one-dark-syntax` and
  `packages/one-dark-ui`, MIT)

Only colour values are taken; their licenses are in
[THIRD_PARTY_LICENSES](THIRD_PARTY_LICENSES).

### The theme in the kernel

Plots can follow the theme. jupyter-modernize tells every Python kernel the
current theme (name, light or dark, a few colours) when it starts and on
every theme change; it stores it in `builtins.__jupyter_theme__`.
[`lite/content/jupyter_theme.py`](lite/content/jupyter_theme.py) is a small
helper for it, without dependencies: copy it next to your notebook, then

```python
import jupyter_theme
jupyter_theme.use_matplotlib()  # matplotlib in the theme's colours
```

After switching the theme, re-run a cell to redraw its plot.

`jupyter_theme.theme()` is the interface for any plotting library, a dict
(colours as `#rrggbb`, `None` before a theme was sent):

| Key                 | Value                                           |
| ------------------- | ----------------------------------------------- |
| `name`              | theme name, e.g. `"Monokai"`                    |
| `light`             | `True` for a light theme                        |
| `colors.background` | page / plot background                          |
| `colors.foreground` | text                                            |
| `colors.muted`      | secondary text (ticks)                          |
| `colors.grid`       | borders, grid lines                             |
| `colors.accents`    | six colours for data series (from the syntax colours) |

`use_matplotlib()` is one adapter on top of it. Others would be a few lines,
for example:

```python
c = jupyter_theme.theme()["colors"]
# plotly: a layout template
plotly.io.templates["jupyter"] = go.layout.Template(layout=dict(
    paper_bgcolor=c["background"], plot_bgcolor=c["background"],
    font_color=c["foreground"], colorway=c["accents"]))
# altair: a theme config
alt.themes.register("jupyter", lambda: {"config": {
    "background": c["background"], "range": {"category": c["accents"]},
    "axis": {"labelColor": c["muted"], "titleColor": c["foreground"], "gridColor": c["grid"]}}})
```

## Development

```
pixi run build    # builds the labextension and a wheel in dist/
pixi run lite     # builds the JupyterLite demo site in _site/
pixi run watch    # JupyterLab on the source, rebuilt on every change (reload the page)
```

## Release

Bump the version in `package.json` and `pyproject.toml`, then publish a GitHub
release. CI uploads the wheel to PyPI.
