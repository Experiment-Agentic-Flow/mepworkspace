import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import type { DocEntry } from '../../doc-entry.model';
import { FabuiModalComponent } from '../../../components/fabui-modal/fabui-modal.component';

export const DOC_ENTRIES: DocEntry[] = [
	{
		id: 'fabui-modal',
		title: 'Fabui Modal',
		selector: '<fabui-modal>',
		path: 'components/fabui-modal',
		description: 'Native dialog-based modal with header, body, and action slots.',
		usageTemplate: `
<fabui-modal
	[open]="modalOpen()"
	(openChange)="modalOpen.set($event)"
	[horizontalPosition]="'center'"
	[verticalPosition]="'center'"
>
	<div fabui-modal-title>Dialog title</div>
	<p>Body content goes here.</p>
	<div fabui-modal-actions>
		<button type="button" (click)="modalOpen.set(false)">Close</button>
	</div>
</fabui-modal>
`.trim(),
		usageTs: `
readonly modalOpen = signal(false);
`.trim(),
	},
];

@Component({
	selector: 'fabui-shared-common-ui-doc-fabui-modal-demo',
	standalone: true,
	imports: [FabuiModalComponent],
	templateUrl: './fabui-modal-demo.component.html',
	styleUrls: ['../demo-shared.scss', './fabui-modal-demo.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiModalDemoComponent {
	readonly modalOpen = signal(false);
}
