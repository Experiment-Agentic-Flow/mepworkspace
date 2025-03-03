import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DialogRef } from '@ngneat/dialog';

@Component({
  selector: 'mep-custom-dialog',
  templateUrl: './custom-dialog.component.html',
  styleUrls: ['./custom-dialog.component.scss'],
  standalone: false
})
export class CustomDialogComponent implements OnInit, AfterViewInit {
  @ViewChild('submitButton') submitButton!: ElementRef;
  constructor(public ref: DialogRef) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.submitButton?.nativeElement.focus();
  }
}
