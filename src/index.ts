import {
  JupyterFrontEnd,
  JupyterFrontEndPlugin
} from '@jupyterlab/application';
import {
  ICommandPalette,
  IThemeManager
} from '@jupyterlab/apputils';
import { INotebookTracker } from '@jupyterlab/notebook';
import {
  EditorExtensionRegistry,
  IEditorExtensionRegistry
} from '@jupyterlab/codemirror';
import { ISettingRegistry } from '@jupyterlab/settingregistry';
import { LabIcon } from '@jupyterlab/ui-components';
import {
  addCursorAbove,
  addCursorBelow,
  copyLineDown,
  copyLineUp,
  deleteLine,
  moveLineDown,
  moveLineUp,
  selectLine,
  toggleComment
} from '@codemirror/commands';
import {
  selectNextOccurrence,
  selectSelectionMatches
} from '@codemirror/search';
import { Prec } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { DisposableSet } from '@lumino/disposable';

import {
  LOOK_CLASSES,
  markPromptCounts,
  setFileIcons,
  setTabIcons
} from './look';

/** New default settings of other plugins (as in a site's overrides.json). */
const DEFAULTS: { [plugin: string]: { [key: string]: any } } = {
  '@jupyterlab/apputils-extension:themes': { theme: 'VS Code Dark+' },
  '@jupyterlab/apputils-extension:sessionDialogs': {
    skipKernelRestartDialog: true
  },
  '@jupyterlab/completer-extension:manager': { autoCompletion: true },
  // the command palette pops up at the top centre, as in VS Code
  '@jupyterlab/apputils-extension:palette': { modal: true },
  '@jupyterlab/terminal-extension:plugin': {
    fontFamily: '"JetBrains Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace'
  },
  '@jupyterlab/codemirror-extension:plugin': {
    defaultConfig: {
      lineNumbers: true,
      codeFolding: true,
      matchBrackets: true,
      autoClosingBrackets: true,
      highlightActiveLine: true,
      rectangularSelection: true
    }
  },
  '@jupyterlab/notebook-extension:tracker': {
    codeCellConfig: {
      lineNumbers: true,
      codeFolding: true,
      autoClosingBrackets: true
    }
  }
};

/** Theme name, and whether it is light. */
const THEMES: [string, boolean][] = [
  ['VS Code Dark+', false],
  ['VS Code Light+', true],
  ['One Dark', false]
];

/** An eraser and a run arrow; jp-icon3 takes the theme's icon colour. */
const clearRunIcon = new LabIcon({
  name: 'jupyter-modernize:clear-run',
  svgstr: `<svg xmlns="http://www.w3.org/2000/svg" width="16" viewBox="0 0 24 24">
  <g class="jp-icon3" fill="#616161">
    <path d="M1.7 13.3 8 7a1.4 1.4 0 0 1 2 0l2.6 2.6a1.4 1.4 0 0 1 0 2L7.4 16.8H4.6l-2.9-2.9a.5.5 0 0 1 0-.6z"/>
    <rect x="1.5" y="18.4" width="10" height="1.6" rx=".8"/>
    <path d="M14.5 5.5v13l8.5-6.5z"/>
  </g>
</svg>`
});

/** VS Code / Sublime Text keys, all bound to CodeMirror's own commands. */
const editorKeys = Prec.highest(
  keymap.of([
    { key: 'Mod-d', run: selectNextOccurrence, preventDefault: true },
    { key: 'Mod-Shift-l', run: selectSelectionMatches, preventDefault: true },
    { key: 'Alt-ArrowUp', run: moveLineUp },
    { key: 'Alt-ArrowDown', run: moveLineDown },
    { key: 'Shift-Alt-ArrowUp', run: copyLineUp },
    { key: 'Shift-Alt-ArrowDown', run: copyLineDown },
    { key: 'Mod-Shift-k', run: deleteLine },
    { key: 'Mod-/', run: toggleComment },
    { key: 'Mod-l', run: selectLine, preventDefault: true },
    { key: 'Mod-Alt-ArrowUp', run: addCursorAbove },
    { key: 'Mod-Alt-ArrowDown', run: addCursorBelow }
  ])
);

/**
 * Set the values the user has not set. An installed package cannot add to a
 * site's overrides.json (neither in JupyterLab nor in JupyterLite), so they
 * go into the user settings, where the user can change them later.
 */
async function setDefaults(
  registry: ISettingRegistry,
  plugin: string,
  values: { [key: string]: any }
): Promise<void> {
  const settings = await registry.load(plugin);
  for (const [key, value] of Object.entries(values)) {
    if (settings.user[key] === undefined) {
      const old = settings.composite[key];
      await settings.set(
        key,
        typeof old === 'object' && old !== null ? { ...old, ...value } : value
      );
    }
  }
}

/** All file paths below `path`, without hidden files and folders. */
async function listFiles(app: JupyterFrontEnd, path = ''): Promise<string[]> {
  // without content: true, JupyterLite gives a subfolder no content
  const model = await app.serviceManager.contents.get(path, { content: true });
  const files: string[] = [];
  for (const item of model.content ?? []) {
    if (item.name.startsWith('.')) {
      continue;
    }
    if (item.type === 'directory') {
      files.push(...(await listFiles(app, item.path)));
    } else {
      files.push(item.path);
    }
  }
  return files;
}

const plugin: JupyterFrontEndPlugin<void> = {
  id: 'jupyter-modernize:plugin',
  description: 'VS Code / Sublime Text look and feel',
  autoStart: true,
  requires: [
    IEditorExtensionRegistry,
    ISettingRegistry,
    ICommandPalette,
    IThemeManager,
    INotebookTracker
  ],
  activate: (
    app: JupyterFrontEnd,
    editors: IEditorExtensionRegistry,
    settings: ISettingRegistry,
    palette: ICommandPalette,
    themes: IThemeManager,
    notebooks: INotebookTracker
  ) => {
    // Themes: JupyterLab's dark or light theme, with the colours of
    // style/themes.css on top (selected by body[data-jp-theme-name]).
    for (const [name, isLight] of THEMES) {
      const base = isLight ? 'theme-light-extension' : 'theme-dark-extension';
      themes.register({
        name,
        isLight,
        themeScrollbars: true,
        load: () => themes.loadCSS(`@jupyterlab/${base}/index.css`),
        unload: () => Promise.resolve(undefined)
      });
    }

    editors.addExtension({
      name: 'jupyter-modernize:keymap',
      factory: () => EditorExtensionRegistry.createImmutableExtension(editorKeys)
    });

    // The look (src/look.ts): all on at once, then as the settings say.
    markPromptCounts();
    const classes = Object.values(LOOK_CLASSES);
    document.body.classList.add(...classes);
    let restoreIcons: (() => void) | null = setFileIcons(app.docRegistry);
    setTabIcons(app.shell, app.docRegistry, () => restoreIcons !== null);
    settings
      .load(plugin.id)
      .then(own => {
        const apply = () => {
          for (const [key, cls] of Object.entries(LOOK_CLASSES)) {
            document.body.classList.toggle(cls, own.composite[key] !== false);
          }
          if (own.composite.fileIcons === false && restoreIcons) {
            restoreIcons(); // file browser and new tabs; open tabs keep theirs
            restoreIcons = null;
          } else if (own.composite.fileIcons !== false && !restoreIcons) {
            restoreIcons = setFileIcons(app.docRegistry);
          }
        };
        apply();
        own.changed.connect(apply);
      })
      .catch(reason => console.warn('jupyter-modernize: settings', reason));

    for (const [id, values] of Object.entries(DEFAULTS)) {
      setDefaults(settings, id, values).catch(reason =>
        console.warn(`jupyter-modernize: no defaults for ${id}`, reason)
      );
    }

    // One button (notebook toolbar, see schema/plugin.json): clear and rerun.
    app.commands.addCommand('jupyter-modernize:clear-restart-run-all', {
      label: 'Clear and Rerun',
      caption: 'Clear outputs, restart kernel and run all',
      icon: clearRunIcon,
      isEnabled: () => notebooks.currentWidget !== null,
      execute: async () => {
        const panel = notebooks.currentWidget;
        if (!panel) {
          return;
        }
        await app.commands.execute('notebook:clear-all-cell-outputs');
        await panel.sessionContext.restartKernel();
        await app.commands.execute('notebook:run-all-cells');
      }
    });

    // Quick open: the command palette, with one "Open File" item per file.
    let items = new DisposableSet();
    app.commands.addCommand('jupyter-modernize:open-file', {
      label: args => args.path as string,
      execute: args =>
        app.commands.execute('docmanager:open', { path: args.path })
    });
    app.commands.addCommand('jupyter-modernize:quick-open', {
      label: 'Quick Open File',
      execute: async () => {
        items.dispose();
        items = new DisposableSet();
        for (const path of await listFiles(app)) {
          items.add(
            palette.addItem({
              command: 'jupyter-modernize:open-file',
              args: { path },
              category: 'Open File'
            })
          );
        }
        await app.commands.execute('apputils:activate-command-palette');
      }
    });
  }
};

export default plugin;
