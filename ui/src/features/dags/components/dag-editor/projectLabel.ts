// Copyright The Dagu Authors
// SPDX-License-Identifier: GPL-3.0-or-later

import { isMap, isScalar, isSeq, type YAMLMap } from 'yaml';
import { editDocument } from '@/features/visual-editor/doc/patch';
import { PROJECT_PATTERN } from '@/lib/projects';

function removeProject(map: YAMLMap) {
  for (const { key } of [...map.items]) {
    if (isScalar(key) && String(key.value).toLowerCase() === 'project')
      map.delete(key.value);
  }
}

// Use the editor's patcher so undo, comments, and later YAML documents survive.
export function editProject(text: string, name: string) {
  return editDocument(text, (doc) => {
    const unsupported = {
      ok: false,
      code: 'unsupportedForm',
      message: 'Edit the project label in YAML for this workflow.',
    } as const;
    if (
      !isMap(doc.contents) ||
      (name && !new RegExp(PROJECT_PATTERN).test(name))
    )
      return unsupported;
    const field = !doc.has('labels') && doc.has('tags') ? 'tags' : 'labels';
    const labels = doc.get(field, true);
    const label = 'project=' + name;
    const isProject = (v: string) => /^project\s*(=|$)/i.test(v.trim());
    if (isMap(labels)) {
      removeProject(labels);
      if (name) labels.set('project', name);
    } else if (isSeq(labels)) {
      for (let index = labels.items.length - 1; index >= 0; index--) {
        const item = labels.items[index];
        if (isMap(item)) {
          removeProject(item);
          if (!item.items.length) labels.delete(index);
        } else if (isScalar(item)) {
          if (isProject(String(item.value))) labels.delete(index);
        } else return unsupported;
      }
      if (name) labels.add(doc.createNode(label));
    } else if (isScalar(labels) && typeof labels.value === 'string') {
      const existing = labels.value.trim();
      const split =
        existing.includes('=') && !existing.includes(',') ? /\s+/ : /,/;
      const remaining = existing
        .split(split)
        .map((s) => s.trim())
        .filter((v) => v && !isProject(v));
      if (name) remaining.push(label);
      labels.value = remaining.join(',');
    } else if (!doc.has(field)) {
      if (name) doc.set(field, [label]);
    } else return unsupported;
  });
}
