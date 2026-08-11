import { ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges, ChangeDetectionStrategy } from '@angular/core';
import { SharedApiService } from '@hcworkspace/admin-assist-portal/shared/data-access';
import { InfoModal } from '@hcworkspace/admin-assist-portal/shared/model';

@Component({
  selector: 'mep-info-modal',
  templateUrl: './info-modal.component.html',
  styleUrl: './info-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class InfoModalComponent implements OnChanges {
  @Input() infoModal: InfoModal | undefined;

  constructor(
    private sharedApi: SharedApiService,
    private cd: ChangeDetectorRef
  ) {}

  private submitted = false;

  async ngOnChanges(changes: SimpleChanges) {
    const infoModal = changes['infoModal']?.currentValue as InfoModal | undefined;

    if (infoModal) {
      this.cd.detectChanges();
      const modalEl = document.querySelector(`modus-wc-modal[modal-id="${infoModal.id}"]`);
      await (modalEl as any)?.componentOnReady?.();

      const dialogEl = document.querySelector<HTMLDialogElement>(`#${infoModal.id}`);
      dialogEl?.addEventListener('close', () => this.onDialogClose(), { once: true });
      dialogEl?.showModal();
    }
  }

  private onDialogClose() {
    if (this.infoModal?.useEvents) {
      switch (this.submitted) {
        case true:
          this.submitted = false;
          this.sharedApi.onSubmit();
          break;

        case false:
          this.sharedApi.onCancel();
          break;
      }
    } else {
      this.sharedApi.resetModal();
    }
  }

  primaryBtnClick() {
    this.submitted = true;
    document.querySelector<HTMLDialogElement>(`#${this.infoModal?.id}`)?.close();
  }

  secondaryBtnClick() {
    this.submitted = false;
    document.querySelector<HTMLDialogElement>(`#${this.infoModal?.id}`)?.close();
  }
}
