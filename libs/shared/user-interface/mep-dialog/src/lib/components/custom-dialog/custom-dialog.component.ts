import { AfterViewInit, Component, ElementRef, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { DialogRef } from '@ngneat/dialog';
import { MEPDialogOptions, MEPDialogResult } from './models/dialog-options';

@Component({
  selector: 'mep-custom-dialog',
  templateUrl: './custom-dialog.component.html',
  styleUrls: ['./custom-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CustomDialogComponent implements OnInit, AfterViewInit {
  @ViewChild('submitButton') submitButton!: ElementRef;
  dialogOptions: MEPDialogOptions;

  readonly primaryResult = MEPDialogResult.Primary;
  readonly secondaryResult = MEPDialogResult.Secondary;
  readonly outlineResult = MEPDialogResult.Outline;
  readonly cancelResult = MEPDialogResult.Cancel;

  constructor(public ref: DialogRef) {
    this.dialogOptions = this.ref.data;
  }

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.submitButton?.nativeElement.focus();
  }

  onDontShowAgainChange(event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    localStorage.setItem(this.dialogOptions.doNotShowAgainOptions.key, checkbox.checked.toString());
  }
}
