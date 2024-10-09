import { Component, Input, OnDestroy } from '@angular/core';

@Component({
  selector: 'mep-base-popup',
  templateUrl: './base-popup.component.html',
  styleUrl: './base-popup.component.scss',
})
export class BasePopupComponent implements OnDestroy {
  @Input() visible: boolean = false;
  @Input() width: string;

  onPopupShown() {
    document.body.style.overflow = 'hidden';
  }

  onPopupHidden() {
    document.body.style.overflow = '';
  }

  ngOnDestroy() {
    document.body.style.overflow = '';
  }
}
