"""The JupyterLab theme, in the kernel (sent by jupyter-modernize).

    import jupyter_theme
    jupyter_theme.theme()           # the theme, for any plotting library
    jupyter_theme.use_matplotlib()  # matplotlib in the colours of the theme

theme() is a dict:

    {"name": "Monokai", "light": False,
     "colors": {"background": "#272822", "foreground": ..., "muted": ...,
                "grid": ..., "accents": ["#66d9ef", ...]}}

(colours as #rrggbb). jupyter-modernize sends it when the kernel starts and
whenever the theme changes; after a change, re-run a cell to redraw its
plot. No dependencies (matplotlib only for use_matplotlib).
"""

import builtins

_matplotlib = False


def theme():
    """The current theme, or None if no theme was sent."""
    return getattr(builtins, "__jupyter_theme__", None)


def use_matplotlib():
    """Apply the theme to matplotlib now and on every theme change."""
    global _matplotlib
    _matplotlib = True
    _apply(theme())


def _apply(current):
    if not (_matplotlib and current):
        return
    import matplotlib as mpl

    c = current["colors"]
    mpl.rcParams.update(
        {
            "figure.facecolor": c["background"],
            "axes.facecolor": c["background"],
            "axes.edgecolor": c["grid"],
            "axes.labelcolor": c["foreground"],
            "text.color": c["foreground"],
            "xtick.color": c["muted"],
            "ytick.color": c["muted"],
            "grid.color": c["grid"],
            "legend.edgecolor": c["grid"],
            "axes.prop_cycle": mpl.cycler(color=c["accents"]),
        }
    )


builtins.__dict__.setdefault("__jupyter_theme_hooks__", []).append(_apply)
