// Copyright The Dagu Authors
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import {
  projectDAGSpec,
  projectName,
  projectNames,
  withProjectFilter,
} from '../projects';

describe('projects', () => {
  it('uses literal project labels and keeps other filters', () => {
    expect(
      projectNames(['project=prod', 'Project=prod', 'project=ops/db', 'env=qa'])
    ).toEqual(['ops/db', 'prod']);
    expect(projectName(['project=ops*'])).toBe('');
    expect(withProjectFilter(['project=ops', 'owner=me'], '!project')).toEqual([
      'owner=me',
      '!project',
    ]);
    expect(withProjectFilter(['!project', 'env=prod'], 'project=api')).toEqual([
      'env=prod',
      'project=api',
    ]);
    expect(withProjectFilter(['PROJECT=api', 'env=prod'], '')).toEqual([
      'env=prod',
    ]);
  });
  it('creates a workflow in a project', () => {
    expect(parse(projectDAGSpec('ops')).labels).toEqual(['project=ops']);
  });
});
