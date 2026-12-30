// Copyright The Dagu Authors
// SPDX-License-Identifier: GPL-3.0-or-later

// A project is a workflow label. Keep its filter in the normal query so
// saved views, links, pagination and run history use the same scope.
export const NO_PROJECT = '!project';
export const PROJECT_PATTERN = String.raw`^[a-zA-Z0-9][a-zA-Z0-9_.\/\-]{0,254}$`;
const validProject = new RegExp(PROJECT_PATTERN);

export function projectName(labels: string[]): string {
  for (const label of labels) {
    const value = /^project=(.+)$/i.exec(label)?.[1];
    if (value && validProject.test(value)) return value;
  }
  return '';
}

export function projectNames(labels: string[]): string[] {
  const names = new Map<string, string>();
  for (const label of labels) {
    const name = projectName([label]);
    if (name) names.set(name.toLowerCase(), name);
  }
  return [...names.values()].sort((a, b) => a.localeCompare(b));
}

export function withProjectFilter(labels: string[], filter: string): string[] {
  const rest = labels.filter((label) => !/^!?project(?:=|$)/i.test(label));
  return filter ? [...rest, filter] : rest;
}

export function projectDAGSpec(project: string): string {
  return `labels: [${JSON.stringify('project=' + project)}]\nsteps:\n  - name: hello\n    run: echo hello\n`;
}
