// Copyright The Dagu Authors
// SPDX-License-Identifier: GPL-3.0-or-later

import { it, expect } from 'vitest';
import { editProject } from '../projectLabel';

it.each([
  'labels: {project: old, env: prod}',
  'labels: [project=old, env=prod]',
  'labels: project=old env=prod',
  'tags: [{project: old}, env=prod]',
])('moves a workflow without rewriting sibling DAGs, %s', (labels) => {
  const child = '---\nname: child\nlabels: [project=old]\n';
  const edited = editProject(labels + '\n# keep\nsteps: []\n' + child, 'new');
  expect(edited.ok).toBe(true);
  if (!edited.ok) return;
  expect(edited.text).toContain('prod');
  expect(edited.text.split('---')[0]).not.toContain('old');
  expect(edited.text).toContain('new');
  expect(edited.text).toContain('# keep');
  expect(edited.text.endsWith(child)).toBe(true);
  const clear = editProject(edited.text, '');
  expect(clear.ok && clear.text).not.toContain('new');
});
