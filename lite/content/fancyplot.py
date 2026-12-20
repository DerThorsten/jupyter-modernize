"""Fancy plots, mostly here to show off the editor.

Open this file in the file editor to see the minimap, indentation guides,
code folding and syntax highlighting at work.

Usage in a notebook (colours from matplotlib's settings, e.g. the theme's
after jupyter_theme.use_matplotlib())::

    import fancyplot
    fancyplot.gallery()
"""

from dataclasses import dataclass
import math

import matplotlib.pyplot as plt
import numpy as np


def accents():
    """The colours of matplotlib's colour cycle."""
    return plt.rcParams["axes.prop_cycle"].by_key()["color"]


# ---------------------------------------------------------------------------
# curves
# ---------------------------------------------------------------------------


@dataclass
class Curve:
    """A 2D curve, sampled at `points` values of the parameter t."""

    title: str = "curve"
    points: int = 2000
    turns: float = 1.0
    color: int = 0  # index into the colour cycle

    def t(self):
        return np.linspace(0, 2 * math.pi * self.turns, self.points)

    def xy(self):
        raise NotImplementedError

    def draw(self, ax):
        x, y = self.xy()
        colors = accents()
        ax.plot(x, y, color=colors[self.color % len(colors)], linewidth=1.2)
        _clean(ax, self.title)


@dataclass
class Lissajous(Curve):
    """x = sin(a t + delta), y = sin(b t)."""

    title: str = "lissajous"
    a: int = 3
    b: int = 4
    delta: float = math.pi / 2

    def xy(self):
        t = self.t()
        return np.sin(self.a * t + self.delta), np.sin(self.b * t)


@dataclass
class Rose(Curve):
    """r = cos(k t), a flower with k (or 2k) petals."""

    title: str = "rose"
    k: float = 5
    color: int = 2

    def xy(self):
        t = self.t()
        r = np.cos(self.k * t)
        return r * np.cos(t), r * np.sin(t)


@dataclass
class Spirograph(Curve):
    """A small wheel of radius r rolling inside a big one of radius R."""

    title: str = "spirograph"
    R: float = 8
    r: float = 3
    d: float = 5
    turns: float = 3
    color: int = 1

    def xy(self):
        t = self.t()
        k = (self.R - self.r) / self.r
        x = (self.R - self.r) * np.cos(t) + self.d * np.cos(k * t)
        y = (self.R - self.r) * np.sin(t) - self.d * np.sin(k * t)
        return x, y


@dataclass
class Butterfly(Curve):
    """Temple Fay's butterfly curve."""

    title: str = "butterfly"
    turns: float = 12
    points: int = 6000
    color: int = 3

    def xy(self):
        t = self.t()
        r = np.exp(np.cos(t)) - 2 * np.cos(4 * t) - np.sin(t / 12) ** 5
        return r * np.sin(t), r * np.cos(t)


# ---------------------------------------------------------------------------
# point clouds and fields
# ---------------------------------------------------------------------------


@dataclass
class Sunflower:
    """Seeds placed with the golden angle (phyllotaxis)."""

    title: str = "sunflower"
    seeds: int = 900

    def draw(self, ax):
        golden_angle = math.pi * (3 - math.sqrt(5))
        n = np.arange(self.seeds)
        r = np.sqrt(n)
        theta = n * golden_angle
        colors = accents()
        seed_colors = [colors[i % len(colors)] for i in n]
        ax.scatter(r * np.cos(theta), r * np.sin(theta), s=6, c=seed_colors)
        _clean(ax, self.title)


@dataclass
class Interference:
    """Two circular waves meeting each other."""

    title: str = "interference"
    size: int = 300
    frequency: float = 18.0

    def draw(self, ax):
        axis = np.linspace(-1, 1, self.size)
        x, y = np.meshgrid(axis, axis)
        wave = np.zeros_like(x)
        for cx in (-0.4, 0.4):
            wave += np.sin(self.frequency * np.hypot(x - cx, y))
        ax.imshow(wave, cmap="magma", extent=(-1, 1, -1, 1))
        _clean(ax, self.title)


# ---------------------------------------------------------------------------
# helpers
# ---------------------------------------------------------------------------


def _clean(ax, title):
    """No ticks, no frame, square aspect: just the picture."""
    ax.set_title(title, fontsize=10)
    ax.set_aspect("equal")
    ax.set_xticks([])
    ax.set_yticks([])
    ax.grid(False)
    for spine in ax.spines.values():
        spine.set_visible(False)


def default_plots():
    return [
        Lissajous(),
        Rose(),
        Spirograph(),
        Butterfly(),
        Sunflower(),
        Interference(),
    ]


def gallery(plots=None, columns=3, size=3.2):
    """Draw all plots in a grid and return the figure."""
    plots = plots or default_plots()
    rows = math.ceil(len(plots) / columns)
    fig, axes = plt.subplots(
        rows,
        columns,
        figsize=(columns * size, rows * size),
    )
    axes = np.atleast_1d(axes).ravel()
    for ax, plot in zip(axes, plots):
        plot.draw(ax)
    for ax in axes[len(plots) :]:
        ax.set_visible(False)
    fig.tight_layout()
    return fig


if __name__ == "__main__":
    gallery()
    plt.show()
