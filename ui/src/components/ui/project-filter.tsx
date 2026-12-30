// Copyright The Dagu Authors
// SPDX-License-Identifier: GPL-3.0-or-later

import { useI18n } from '@/i18n/I18nProvider';
import {
  NO_PROJECT,
  projectName,
  projectNames,
  withProjectFilter,
} from '@/lib/projects';

export function ProjectFilter({
  labels,
  available,
  onChange,
}: {
  labels: string[];
  available: string[];
  onChange: (labels: string[]) => void;
}) {
  const { ts } = useI18n();
  const selected = projectName(labels);
  const filter = selected
    ? 'project=' + selected
    : labels.includes(NO_PROJECT)
      ? NO_PROJECT
      : '';
  return (
    <select
      className="h-9 max-w-48 rounded-md border border-input bg-card px-2 text-sm font-medium shadow-sm"
      aria-label={ts('Project')}
      value={filter}
      onChange={(e) => onChange(withProjectFilter(labels, e.target.value))}
    >
      <option value="">{ts('All projects')}</option>
      <option value={NO_PROJECT}>{ts('Unassigned')}</option>
      {projectNames([...available, ...labels]).map((name) => (
        <option key={name} value={'project=' + name}>
          {name}
        </option>
      ))}
    </select>
  );
}
