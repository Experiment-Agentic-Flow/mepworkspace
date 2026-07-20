import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import type { DocEntry } from '../../doc-entry.model';
import { FabuiToolbarComponent, ToolbarToolId } from '../../../components/toolbar/toolbar.component';

export const DOC_ENTRIES: DocEntry[] = [
  {
    id: 'fabui-toolbar',
    title: 'Fabui Toolbar',
    selector: '<fabui-toolbar>',
    path: 'components/toolbar',
    description: 'Icon toolbar using Modus buttons with dock, size, and active state controls.',
    usageTemplate: `
<fabui-toolbar
	[orientation]="'vertical'"
	[dock]="'host'"
	[positionX]="'center'"
	[positionY]="'top'"
	[fullHeight]="true"
	[buttonSize]="'sm'"
	[buttonColor]="'tertiary'"
	[buttonHasBackground]="false"
	[showActiveState]="true"
	[tools]="toolbarTools"
	(toolSelected)="onToolSelected($event)"
></fabui-toolbar>
`.trim(),
    usageTs: `
readonly toolbarTools: ToolbarToolId[] = ['bill-of-materials', 'refresh', 'close'];
readonly toolbarActive = signal<ToolbarToolId | null>(null);

onToolSelected(event: { id: ToolbarToolId }): void {
	this.toolbarActive.set(event.id);
}
`.trim(),
  },
];

@Component({
  selector: 'fabui-shared-common-ui-doc-fabui-toolbar-demo',
  standalone: true,
  imports: [FabuiToolbarComponent],
  templateUrl: './fabui-toolbar-demo.component.html',
  styleUrls: ['../demo-shared.scss', './fabui-toolbar-demo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiToolbarDemoComponent {
  readonly toolbarActive = signal<ToolbarToolId | null>(null);
  readonly toolbarTools: ToolbarToolId[] = ['bill-of-materials', 'refresh', 'settings', 'close', 'filter'];

  onToolSelected(event: { id: ToolbarToolId } | null): void {
    this.toolbarActive.set(event?.id ?? null);
  }
}
