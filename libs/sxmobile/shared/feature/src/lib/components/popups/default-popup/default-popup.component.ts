import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { BasePopupConfig } from '@hcworkspace/sxmobile/shared/model';
import { PopupControlService } from '../../../services/popup-control.service';
import { Observable } from 'rxjs';
import { PopupTypes } from '../../../enums/popup-types.enum';
import { DefaultPopupTitleComponent } from './default-popup-title/default-popup-title.component';

@Component({
  selector: 'mep-default-popup',
  templateUrl: './default-popup.component.html',
  styleUrl: './default-popup.component.scss',
})
export class DefaultPopupComponent implements OnInit {
  @Input() title: string;
  popupVisible$: Observable<boolean>;
  expand: boolean = false;
  titleHeight: number;
  popupConfig: BasePopupConfig = {
    class: 'default-popup',
    width: 'auto',
    height: 'auto',
    popupPosition: {
      my: 'right bottom',
      at: 'right bottom',
    },
  };

  @ViewChild(DefaultPopupTitleComponent) titleComponent: DefaultPopupTitleComponent;

  constructor(private popupControlService: PopupControlService) {}

  ngOnInit(): void {
    this.popupVisible$ = this.popupControlService.showProjectPopup;
    this.setTitleHeight();
  }

  setTitleHeight(): void {
    setTimeout(() => {
      this.titleHeight = this.titleComponent.titleText.nativeElement.offsetHeight;
    });
  }

  onExpandChange(expand: boolean): void {
    this.expand = expand;
  }

  closePopup(): void {
    this.popupControlService.switchPopup(false, PopupTypes.Default);
  }
}
