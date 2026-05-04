import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LiveCountLegacyHttpApi } from '../utils/livecount-legacy-http.api';

@Component({
  selector: 'lcs-copy-job',
  imports: [FormsModule],
  template: `
    <dialog #dialog closedBy="any">
      <button type="button" class="close" (click)="dialog.close()">X</button>
      <h1>COPY JOB</h1>

      <label>
        New Name:
        <input type="text" placeholder="New job name" [(ngModel)]="newName" required name="newName" autocomplete="on" />
      </label>

      <label>
        <input type="checkbox" [(ngModel)]="copyAnnotations" name="copyAnnotations" />
        Copy Annotations
      </label>

      <label>
        <input type="checkbox" [(ngModel)]="copyDrawings" name="copyDrawings" />
        Copy Drawings
      </label>

      <div class="actions">
        <button type="button" (click)="copyJob()" [disabled]="!canCopy() || inProgress()">
          {{ inProgress() ? 'Copying...' : 'Copy' }}
        </button>
      </div>
    </dialog>
  `,
  styles: `
    dialog[open] {
      display: grid;
      gap: 10px;
      position: relative;

      .close {
        position: absolute;
        top: 8px;
        right: 8px;
        font-weight: bolder;
        cursor: pointer;
      }

      label {
        display: flex;
        gap: 8px;
        align-items: center;
      }

      .actions {
        display: flex;
        justify-content: flex-end;
      }

      button {
        padding: 8px 12px;
        font-weight: bolder;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CopyJobComponent {
  jobId = input.required<string>();
  onCopyJobSuccess = output<string>();

  private readonly legacyHttpApi = new LiveCountLegacyHttpApi();

  protected readonly newName = signal('');
  protected readonly copyAnnotations = signal(true);
  protected readonly copyDrawings = signal(true);
  protected readonly inProgress = signal(false);

  protected readonly canCopy = computed(() => this.jobId().trim().length > 0 && this.newName().trim().length > 0);

  protected async copyJob() {
    if (!this.canCopy()) {
      return;
    }

    try {
      this.inProgress.set(true);
      const response = await this.legacyHttpApi.copyJob(
        this.jobId().trim(),
        this.newName().trim(),
        this.copyDrawings(),
        this.copyAnnotations()
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const responseData = await response.json();
      const newJobId = responseData.job.id;

      this.onCopyJobSuccess.emit(newJobId);

      alert('Job copied successfully.');
      this.dialog().nativeElement.close();
    } catch (error) {
      console.error('Failed to copy job', error);
      alert(`Failed to copy job\n${error instanceof Error ? error.message : String(error)}`);
    } finally {
      this.inProgress.set(false);
    }
  }

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  open() {
    this.dialog().nativeElement.showModal();
  }
}
