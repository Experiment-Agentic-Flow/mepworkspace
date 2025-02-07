import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { BasePopupConfig } from '@hcworkspace/sxmobile/shared/model';
import { Observable } from 'rxjs';
import { PopupControlService } from '../../../services/popup-control.service';
import { PopupTypes } from '../../../enums/popup-types.enum';
import { DefaultPopupTitleComponent } from './default-popup-title/default-popup-title.component';

@Component({
  selector: 'mep-default-popup',
  templateUrl: './default-popup.component.html',
  styleUrl: './default-popup.component.scss',
})
export class DefaultPopupComponent implements OnInit {
  @Input() title: string;
  @Input() showFooter: boolean = false;
  @Input() hideResizeIcon: boolean = false;
  @Input() fullScreen: boolean = false;
  popupVisible$: Observable<boolean>;
  popupConfig: BasePopupConfig;
  titleHeight: number;
  @ViewChild(DefaultPopupTitleComponent) titleComponent: DefaultPopupTitleComponent;

  constructor(private popupControlService: PopupControlService) {}

  ngOnInit(): void {
    this.popupVisible$ = this.popupControlService.showProjectPopup;
    this.setTitleHeight();
    this.setPopupConfig();
  }

  setPopupConfig() {
    this.popupConfig = {
      class: this.showFooter ? 'default-popup with-footer' : 'default-popup',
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
    this.popupControlService.switchPopup(false, PopupTypes.Default);
  }
}
