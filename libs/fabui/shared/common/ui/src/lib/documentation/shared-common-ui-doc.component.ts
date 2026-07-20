import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

import type { DocEntry } from './doc-entry.model';
import { DEMO_COMPONENTS, DEMO_DOC_ENTRIES } from './demos/demo-registry';

type DocMenuEntry = {
  id: string;
  label: string;
};

type DocSection = {
  title: string;
  entries?: DocMenuEntry[];
  children?: DocSection[];
};

const DOC_ENTRIES: DocEntry[] = [...DEMO_DOC_ENTRIES];

const DOC_ENTRY_INDEX = Object.fromEntries(DOC_ENTRIES.map((entry) => [entry.id, entry]));

const DOC_SECTIONS: DocSection[] = [
  {
    title: 'components',
    entries: [
      { id: 'fabui-panel', label: 'panel' },
      { id: 'fabui-toolbar', label: 'toolbar' },
    ],
  },
  {
    title: 'modus-components',
    children: [
      {
        title: 'forms',
        entries: [
          { id: 'fabui-modus-wc-checkbox', label: 'checkbox' },
          { id: 'fabui-modus-wc-date', label: 'date' },
          { id: 'fabui-modus-wc-number', label: 'number' },
          { id: 'fabui-modus-wc-radio', label: 'radio' },
          { id: 'fabui-modus-wc-select', label: 'select' },
          { id: 'fabui-modus-wc-slider', label: 'slider' },
          { id: 'fabui-modus-wc-switch', label: 'switch' },
          { id: 'fabui-modus-wc-text', label: 'text' },
          { id: 'fabui-modus-wc-textarea', label: 'textarea' },
          { id: 'fabui-modus-wc-time', label: 'time' },
        ],
      },
      {
        title: 'modal',
        entries: [{ id: 'fabui-modus-wc-modal', label: 'modal' }],
      },
    ],
  },
];

const ORDERED_ENTRIES = flattenDocEntries(DOC_SECTIONS, DOC_ENTRY_INDEX);
const ENTRY_INDEX_MAP = new Map(ORDERED_ENTRIES.map((entry, index) => [entry.id, index]));

@Component({
  selector: 'fabui-shared-common-ui-doc',
  standalone: true,
  imports: DEMO_COMPONENTS,
  templateUrl: './shared-common-ui-doc.component.html',
  styleUrls: ['./shared-common-ui-doc.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SharedCommonUiDocComponent {
  readonly docSections = DOC_SECTIONS;
  readonly orderedEntries = ORDERED_ENTRIES;
  readonly activeEntryId = signal(ORDERED_ENTRIES[0]?.id ?? '');
  readonly activeEntry = computed(() => DOC_ENTRY_INDEX[this.activeEntryId()] ?? ORDERED_ENTRIES[0]);
  readonly usageTab = signal<'template' | 'ts'>('template');
  readonly activeUsageTab = computed(() => {
    const entry = this.activeEntry();
    return entry?.usageTs ? this.usageTab() : 'template';
  });

  selectEntry(entryId: string): void {
    this.activeEntryId.set(entryId);
    this.usageTab.set('template');
  }

  entryIndex(entryId: string): number {
    return ENTRY_INDEX_MAP.get(entryId) ?? 0;
  }

  setUsageTab(tab: 'template' | 'ts'): void {
    this.usageTab.set(tab);
  }
}

function flattenDocEntries(sections: DocSection[], entryIndex: Record<string, DocEntry>): DocEntry[] {
  const ordered: DocEntry[] = [];

  const walk = (nodes: DocSection[]) => {
    for (const section of nodes) {
      if (section.entries) {
        for (const entry of section.entries) {
          const found = entryIndex[entry.id];
          if (found) {
            ordered.push(found);
          }
        }
      }

      if (section.children) {
        walk(section.children);
      }
    }
  };

  walk(sections);
  return ordered;
}
