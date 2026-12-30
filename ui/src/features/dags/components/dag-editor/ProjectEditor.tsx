// Copyright The Dagu Authors
// SPDX-License-Identifier: GPL-3.0-or-later

import { useState } from 'react';
import { Folder } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { useI18n } from '@/i18n/I18nProvider';
import { PROJECT_PATTERN, projectNames } from '@/lib/projects';
import { useQuery } from '@/hooks/api';
import { useRemoteNode } from '@/contexts/RemoteNodeContext';
import type { TextEdit } from '@/features/visual-editor/contracts';
import { editProject } from './projectLabel';

export function ProjectEditor({
  project,
  text,
  apply,
}: {
  project: string;
  text: string;
  apply: (text: string, edits: TextEdit[], source: string) => void;
}) {
  const { ts } = useI18n();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);
  const remoteNode = useRemoteNode();
  const { data } = useQuery(
    '/dags/labels',
    open ? { params: { query: { remoteNode } } } : null
  );
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="xs"
        title={ts('Edit project')}
        aria-label={ts('Edit project')}
        onClick={() => {
          setValue(project);
          setError(false);
          setOpen(true);
        }}
      >
        <Folder className="size-3.5" />
        <span className="max-w-24 truncate">{project || ts('Project')}</span>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{ts('Edit project')}</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              const result = editProject(text, value);
              if (!result.ok) {
                setError(true);
                return;
              }
              apply(text, result.edits, 'dagu-project');
              setOpen(false);
            }}
          >
            <Input
              aria-label={ts('Project')}
              placeholder={ts('Unassigned')}
              list="project-options"
              pattern={PROJECT_PATTERN}
              maxLength={255}
              title={ts(
                'Start with a letter or number. Use letters, numbers, dots, underscores, slashes or hyphens.'
              )}
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
            <datalist id="project-options">
              {projectNames(data?.labels ?? []).map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            {error && (
              <p role="alert" className="text-xs text-destructive">
                {ts('Edit the project label in YAML for this workflow.')}
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpen(false)}
              >
                {ts('Cancel')}
              </Button>
              <Button type="submit" variant="primary">
                {ts('Apply')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
