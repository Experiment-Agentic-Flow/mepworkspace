import { Component, Input, OnInit } from '@angular/core';
import { DialogRef } from '@ngneat/dialog';

@Component({
  selector: 'mep-progress-dialog',
  templateUrl: './mep-progress-dialog.component.html',
  styleUrls: ['./mep-progress-dialog.component.scss'],
})
export class MepProgressDialogComponent implements OnInit {
  public title: string;
  public progress: number;
  public progressText: string;

  constructor(private dialogRef: DialogRef,) {
    this.title = this.dialogRef.data.title;
    this.progress = this.dialogRef.data.progress;
    this.progressText = this.dialogRef.data.progressText;
  }

  ngOnInit(): void {}
}
