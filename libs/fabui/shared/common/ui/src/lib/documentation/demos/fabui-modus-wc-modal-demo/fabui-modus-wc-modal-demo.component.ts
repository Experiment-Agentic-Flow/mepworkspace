import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

import type { DocEntry } from '../../doc-entry.model';
import {
  FabuiModusWcModal,
  ModalResult,
  ModalResultAction,
} from '../../../modus-components/modal/fabui-modus-wc-modal.component';

export const DOC_ENTRIES: DocEntry[] = [
  {
    id: 'fabui-modus-wc-modal',
    title: 'Modus Modal',
    selector: '<fabui-modus-wc-modal>',
    path: 'modus-components/modal',
    description:
      'Declarative wrapper with stacking-safe scroll lock, structured result payloads, and full access to Modus modal options.',
    usageTemplate: `
<fabui-modus-wc-modal
	[visible]="modalOpen()"
	[backdrop]="'default'"
	[position]="'center'"
	[fullscreen]="false"
	[showClose]="true"
	[showFullscreenToggle]="false"
	[customClass]="'doc-modal-accent'"
	[modalId]="'fabui-doc-modal'"
	(modalShow)="onModalShow()"
	(modalClose)="modalOpen.set(false)"
	(modalResult)="handleResult($event)"
>
	<div slot="header">Title</div>
	<div slot="content">Body</div>
	<div slot="footer">
		<button type="button" (click)="modal.cancel({ reason: 'user' })">Cancel</button>
		<button type="button" (click)="modal.confirm({ approved: true })">Confirm</button>
	</div>
</fabui-modus-wc-modal>

<fabui-modus-wc-modal #modal (modalResult)="handleResult($event)">...</fabui-modus-wc-modal>
<button type="button" (click)="modal.show()">Open</button>
`.trim(),
    usageTs: `
readonly modalOpen = signal(false);
readonly modalAction = signal<ModalResultAction | 'none'>('none');

onModalShow(): void {
	this.modalAction.set('none');
}

handleResult(result: ModalResult<unknown>): void {
	this.modalAction.set(result.action);
}
`.trim(),
  },
];

@Component({
  selector: 'fabui-shared-common-ui-doc-modus-wc-modal-demo',
  standalone: true,
  imports: [FabuiModusWcModal],
  templateUrl: './fabui-modus-wc-modal-demo.component.html',
  styleUrls: ['../demo-shared.scss', './fabui-modus-wc-modal-demo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiModusWcModalDemoComponent {
  readonly modusModalOpen = signal(false);
  readonly modusModalResult = signal<ModalResultAction | 'none'>('none');
  readonly modusModalResultData = signal<string | null>(null);
  readonly modalShowCount = signal(0);
  readonly modalCloseCount = signal(0);
  readonly modusModalBackdrop = signal<'default' | 'static'>('default');
  readonly modusModalPosition = signal<'bottom' | 'center' | 'top'>('center');
  readonly modusModalFullscreen = signal(false);
  readonly modusModalShowClose = signal(true);
  readonly modusModalShowFullscreenToggle = signal(false);
  readonly modusModalCustomClass = signal('doc-modal-accent');
  readonly modusModalId = signal('fabui-doc-modal-primary');
  readonly modusModalPayload = signal('Approved in demo');
  readonly stackedModalOpen = signal(false);
  readonly stackedModalResult = signal<ModalResultAction | 'none'>('none');
  readonly stackedModalResultData = signal<string | null>(null);
  readonly stackedModalId = 'fabui-doc-modal-stacked';
  readonly resolvedModusModalId = computed(() => {
    const value = this.modusModalId().trim();
    return value ? value : undefined;
  });
  readonly resolvedModusModalClass = computed(() => {
    const value = this.modusModalCustomClass().trim();
    return value ? value : undefined;
  });

  openModusModal(): void {
    this.modusModalResult.set('none');
    this.modusModalResultData.set(null);
    this.modusModalOpen.set(true);
  }

  onModusModalResult(result: ModalResult<unknown>): void {
    this.modusModalResult.set(result.action);
    this.modusModalResultData.set(formatModalResultData(result.data));
  }

  onModusModalShow(): void {
    this.modalShowCount.update((count) => count + 1);
  }

  onModusModalClose(): void {
    this.modalCloseCount.update((count) => count + 1);
    this.modusModalOpen.set(false);
  }

  onStackedModalResult(result: ModalResult<unknown>): void {
    this.stackedModalResult.set(result.action);
    this.stackedModalResultData.set(formatModalResultData(result.data));
  }

  openStackedModal(): void {
    this.stackedModalResult.set('none');
    this.stackedModalResultData.set(null);
    this.stackedModalOpen.set(true);
  }

  closeStackedModal(): void {
    this.stackedModalOpen.set(false);
  }

  onBackdropChange(event: Event): void {
    const target = event.target as HTMLSelectElement | null;
    const value = target?.value === 'static' ? 'static' : 'default';
    this.modusModalBackdrop.set(value);
  }

  onPositionChange(event: Event): void {
    const target = event.target as HTMLSelectElement | null;
    const value = target?.value;
    if (value === 'top' || value === 'bottom' || value === 'center') {
      this.modusModalPosition.set(value);
    }
  }

  onModalIdInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.modusModalId.set(target?.value ?? '');
  }

  onCustomClassInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.modusModalCustomClass.set(target?.value ?? '');
  }

  onPayloadInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.modusModalPayload.set(target?.value ?? '');
  }

  onFullscreenToggle(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.modusModalFullscreen.set(Boolean(target?.checked));
  }

  onShowCloseToggle(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.modusModalShowClose.set(Boolean(target?.checked));
  }

  onShowFullscreenToggle(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.modusModalShowFullscreenToggle.set(Boolean(target?.checked));
  }
}

function formatModalResultData(data: unknown): string | null {
  if (data === undefined || data === null) {
    return null;
  }

  if (typeof data === 'string') {
    return data;
  }

  try {
    return JSON.stringify(data);
  } catch {
    return String(data);
  }
}
