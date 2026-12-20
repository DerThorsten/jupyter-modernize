/**
 * The look: fonts, flat cells, slim chrome (CSS in style/look.css, switched
 * on by classes on body) and file icons.
 */
import { InputPrompt } from '@jupyterlab/cells';
import { DocumentRegistry } from '@jupyterlab/docregistry';
import { LabIcon } from '@jupyterlab/ui-components';

import c from '../style/icons/c.svg';
import cpp from '../style/icons/cpp.svg';
import css from '../style/icons/css.svg';
import textFile from '../style/icons/document.svg';
import folder from '../style/icons/folder-base.svg';
import html from '../style/icons/html.svg';
import image from '../style/icons/image.svg';
import javascript from '../style/icons/javascript.svg';
import json from '../style/icons/json.svg';
import jupyter from '../style/icons/jupyter.svg';
import markdown from '../style/icons/markdown.svg';
import pdf from '../style/icons/pdf.svg';
import python from '../style/icons/python.svg';
import r from '../style/icons/r.svg';
import table from '../style/icons/table.svg';
import toml from '../style/icons/toml.svg';
import typescript from '../style/icons/typescript.svg';
import yaml from '../style/icons/yaml.svg';

/** Setting name -> class on body that switches on its CSS. */
export const LOOK_CLASSES: { [setting: string]: string } = {
  fonts: 'mz-fonts',
  flatCells: 'mz-flat-cells',
  slimChrome: 'mz-slim'
};

/**
 * The input prompt also keeps its count in data-count, so the CSS of flat
 * cells can show "12" instead of "[12]:" (the text itself is unchanged).
 */
export function markPromptCounts(): void {
  const proto = InputPrompt.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'executionCount');
  if (!setter?.set || (proto as any)._mzMarked) {
    return;
  }
  (proto as any)._mzMarked = true;
  Object.defineProperty(proto, 'executionCount', {
    get: setter.get,
    set(value: string | null) {
      setter.set!.call(this, value);
      this.node.dataset.count = value ?? '';
    },
    configurable: true
  });
}

/** File type -> icon. Existing types get the icon, missing ones are added. */
const FILE_ICONS: [string, string, string[], string[]][] = [
  // name, svg, extensions and mime types (only used for new types)
  ['notebook', jupyter, [], []],
  ['python', python, [], []],
  ['markdown', markdown, [], []],
  ['json', json, [], []],
  ['jsonl', json, [], []],
  ['yaml', yaml, [], []],
  ['csv', table, [], []],
  ['tsv', table, [], []],
  ['r', r, [], []],
  ['PDF', pdf, [], []],
  ['text', textFile, [], []],
  ['directory', folder, [], []],
  ...['svg', 'tiff', 'jpeg', 'gif', 'png', 'bmp', 'webp'].map(
    name => [name, image, [], []] as [string, string, string[], string[]]
  ),
  ['toml', toml, ['.toml'], ['text/x-toml']],
  ['javascript', javascript, ['.js', '.mjs', '.cjs'], ['text/javascript']],
  ['typescript', typescript, ['.ts', '.tsx'], ['text/typescript']],
  ['html', html, ['.html', '.htm'], ['text/html']],
  ['css', css, ['.css'], ['text/css']],
  ['c', c, ['.c', '.h'], ['text/x-csrc']],
  ['cpp', cpp, ['.cpp', '.cc', '.cxx', '.hpp', '.hh'], ['text/x-c++src']]
];

/**
 * Tabs of the file editor show the icon of the file type (JupyterLab gives
 * all of them its text editor icon). Only while `enabled()`.
 */
export function setTabIcons(
  shell: any,
  registry: DocumentRegistry,
  enabled: () => boolean
): void {
  const update = () => {
    if (!enabled()) {
      return;
    }
    for (const widget of shell.widgets('main')) {
      const path = widget.context?.path;
      if (path && widget.title.icon?.name === 'ui-components:text-editor') {
        const icon = registry.getFileTypesForPath(path)[0]?.icon;
        if (icon) {
          widget.title.icon = icon;
        }
      }
    }
  };
  shell.layoutModified?.connect(update);
}

/**
 * Give the file types Material Icon Theme icons. Returns a function that
 * puts JupyterLab's icons back (new file types keep theirs).
 */
export function setFileIcons(registry: DocumentRegistry): () => void {
  const old: [DocumentRegistry.IFileType, LabIcon | undefined][] = [];
  for (const [name, svgstr, extensions, mimeTypes] of FILE_ICONS) {
    const icon = new LabIcon({ name: `jupyter-modernize:file-${name}`, svgstr });
    const type = registry.getFileType(name);
    if (type) {
      old.push([type, type.icon]);
      (type as any).icon = icon;
    } else {
      registry.addFileType({ name, displayName: name, extensions, mimeTypes, icon });
    }
  }
  return () => old.forEach(([type, icon]) => ((type as any).icon = icon));
}
