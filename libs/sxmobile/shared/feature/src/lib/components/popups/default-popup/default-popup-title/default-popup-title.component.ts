import { Component, ElementRef, EventEmitter, Input, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { PopupControlService } from '../../../../services/popup-control.service';
import { PopupTypes } from '../../../../enums/popup-types.enum';

@Component({
  selector: 'mep-default-popup-title',
  templateUrl: './default-popup-title.component.html',
  styleUrl: './default-popup-title.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DefaultPopupTitleComponent {
  @Input() type: PopupTypes;
  @Input() title: string;
  @Input() image: string;
  @Input() showTitleImage: boolean;
  @Input() fullScreen: boolean;
  @Input() hideResizeIcon?: boolean = false;
  @Output() expandChange = new EventEmitter<boolean>();
  @ViewChild('titleText') titleText: ElementRef;
  isProductImageLoaded = false;

  constructor(private readonly popupControlService: PopupControlService) {}

  expandPopup(value: boolean): void {
    this.expandChange.emit(value);
  }

  closePopup(): void {
    this.popupControlService.switchPopup(false, this.type);
  }
}
