import { Component, ChangeDetectionStrategy } from '@angular/core';
import { DialogRef } from '@ngneat/dialog';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-progress-dialog',
  templateUrl: './mep-progress-dialog.component.html',
  styleUrls: ['./mep-progress-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MepProgressDialogComponent {
  public title: string;
  public progress: number = 0;
  public progressText: string = '';

  constructor(private dialogRef: DialogRef) {
    this.title = this.dialogRef.data.title;
    this.dialogRef.data.progressStatus$
      .pipe(takeUntilDestroyed())
      .subscribe((status: { progress: number; progressText: string }) => {
        this.progress = status.progress;
        this.progressText = status.progressText;
      });
  }
}
