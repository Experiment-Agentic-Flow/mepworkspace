import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DialogRef } from '@ngneat/dialog';

export interface DialogResult {
  confirmed: boolean;
  dontShowAgain?: boolean;
}

@Component({
  selector: 'mep-custom-dialog',
  templateUrl: './custom-dialog.component.html',
  styleUrls: ['./custom-dialog.component.scss'],
  standalone: false,
})
export class CustomDialogComponent implements OnInit, AfterViewInit {
  @ViewChild('submitButton') submitButton!: ElementRef;
  dontShowAgain = false;

  constructor(public ref: DialogRef) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.submitButton?.nativeElement.focus();
  }

  onDontShowAgainChange(event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    this.dontShowAgain = checkbox.checked;
  }

  closeDialog(confirmed: boolean): void {
    if (!this.ref?.data?.showDontShowAgain) {
      return this.ref.close(confirmed);
    }
    const result: DialogResult = {
      confirmed,
      dontShowAgain: this.ref?.data?.showDontShowAgain ? this.dontShowAgain : undefined,
    };
    this.ref.close(result);
  }
}
