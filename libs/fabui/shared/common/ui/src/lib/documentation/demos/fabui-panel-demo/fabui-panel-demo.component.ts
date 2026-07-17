import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import type { DocEntry } from '../../doc-entry.model';
import { FabuiPanelComponent } from '../../../components/panel/panel.component';

export const DOC_ENTRIES: DocEntry[] = [
  {
    id: 'fabui-panel',
    title: 'Fabui Panel',
    selector: '<fabui-panel>',
    path: 'components/panel',
    description: 'Dockable, resizable panel for viewport or parent containers.',
    usageTemplate: `
<fabui-panel
	[open]="panelOpen()"
	[position]="'right'"
	[dock]="'parent'"
	[size]="panelSize()"
	[minSize]="300"
	[maxSize]="1200"
	(resized)="onPanelResized($event)"
>
	<div panel-header>Panel title</div>
	<div panel-body>Panel body content</div>
	<div panel-footer>Panel footer content</div>
</fabui-panel>
`.trim(),
    usageTs: `
readonly panelOpen = signal(true);
readonly panelSize = signal(320);

onPanelResized(event: { size: number }): void {
	this.panelSize.set(event.size);
}
`.trim(),
  },
];

@Component({
  selector: 'fabui-shared-common-ui-doc-fabui-panel-demo',
  standalone: true,
  imports: [FabuiPanelComponent],
  templateUrl: './fabui-panel-demo.component.html',
  styleUrls: ['../demo-shared.scss', './fabui-panel-demo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiPanelDemoComponent {
  readonly panelOpen = signal(true);
  readonly panelSize = signal(320);

  togglePanel(): void {
    this.panelOpen.update((open) => !open);
  }

  onPanelResized(event: { size: number }): void {
    this.panelSize.set(event.size);
  }
}
