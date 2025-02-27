import { Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { BasePopupConfig } from '@hcworkspace/sxmobile/shared/model';
import { combineLatest, map, Observable } from 'rxjs';
import { PopupControlService } from '../../../services/popup-control.service';
import { PopupTypes } from '../../../enums/popup-types.enum';
import { DefaultPopupTitleComponent } from './default-popup-title/default-popup-title.component';

@Component({
  selector: 'mep-default-popup',
  templateUrl: './default-popup.component.html',
  styleUrl: './default-popup.component.scss',
})
export class DefaultPopupComponent implements OnInit, OnChanges {
  @Input() id: string;
  @Input() type: PopupTypes;
  @Input() title: string;
  @Input() titleImage: string;
  @Input() showFooter: boolean = false;
  @Input() showTitleImage: boolean = false;
  @Input() extendFooter: boolean = false;
  @Input() hideResizeIcon: boolean = false;
  @Input() fullScreen: boolean = false;
  popupVisible$: Observable<boolean>;
  popupConfig: BasePopupConfig;
  titleHeight: number;
  @ViewChild(DefaultPopupTitleComponent) titleComponent: DefaultPopupTitleComponent;

  constructor(private popupControlService: PopupControlService) {}

  ngOnInit(): void {
    this.popupVisible$ = combineLatest([
      this.popupControlService.showProjectPopup,
      this.popupControlService.showInfoPopup,
      this.popupControlService.showFiltersPopup,
      this.popupControlService.showProductPopup,
    ]).pipe(map(([showProjectPopup, showInfoPopup, showFiltersPopup, showProductPopup]) => showProjectPopup || showInfoPopup || showFiltersPopup || showProductPopup));
    this.setTitleHeight();
    this.setPopupConfig();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.extendFooter) {
      this.setPopupConfig();
    }
  }

  setPopupConfig() {
    const popupClass = `default-popup${this.showFooter ? ' with-footer' : ''}${this.extendFooter ? ' extend-footer' : ''}`;
    this.popupConfig = {
      class: popupClass,
      width: 'auto',
      height: 'auto',
      popupPosition: {
        my: 'right bottom',
        at: 'right bottom',
      },
    };
  }

  setTitleHeight(): void {
    setTimeout(() => {
      this.titleHeight = this.titleComponent.titleText.nativeElement.offsetHeight;
    });
  }

  onExpandChange(fullScreen: boolean): void {
    this.fullScreen = fullScreen;
  }

  closePopup(): void {
    this.popupControlService.switchPopup(false, this.type);
  }
}
