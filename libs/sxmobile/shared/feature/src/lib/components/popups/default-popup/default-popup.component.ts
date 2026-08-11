import { Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { BasePopupConfig } from '@hcworkspace/sxmobile/shared/model';
import { combineLatest, map, Observable } from 'rxjs';
import { PopupControlService } from '../../../services/popup-control.service';
import { PopupTypes } from '../../../enums/popup-types.enum';
import { DefaultPopupTitleComponent } from './default-popup-title/default-popup-title.component';

@Component({
  selector: 'mep-default-popup',
  templateUrl: './default-popup.component.html',
  styleUrl: './default-popup.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DefaultPopupComponent implements OnInit, OnChanges {
  @Input() id: string;
  @Input() type: PopupTypes;
  @Input() title: string;
  @Input() titleImage: string;
  @Input() showFooter: boolean = false;
  @Input() showTitleImage: boolean = false;
  @Input() extendFooter: boolean = false;
  @Input() noPadding: boolean = false;
  @Input() hideResizeIcon: boolean = false;
  @Input() fullScreen: boolean = false;
  @Input() showTitleContainer: boolean = true;
  popupVisible$: Observable<boolean>;
  popupConfig: BasePopupConfig;
  titleHeight: number;
  @ViewChild(DefaultPopupTitleComponent) titleComponent: DefaultPopupTitleComponent;

  constructor(private readonly popupControlService: PopupControlService) {}

  ngOnInit(): void {
    this.popupVisible$ = combineLatest([
      this.popupControlService.showProjectPopup,
      this.popupControlService.showInfoPopup,
      this.popupControlService.showFiltersPopup,
      this.popupControlService.showProductPopup,
      this.popupControlService.showQuickSearchPopup,
      this.popupControlService.showPurchaseListPopup,
      this.popupControlService.showIndustrySwitcherPopup,
    ]).pipe(
      map(
        ([
          showProjectPopup,
          showInfoPopup,
          showFiltersPopup,
          showProductPopup,
          showQuickSearchPopup,
          showPurchaseListPopup,
          showIndustrySwitcherPopup,
        ]) =>
          showProjectPopup ||
          showInfoPopup ||
          showFiltersPopup ||
          showProductPopup ||
          showQuickSearchPopup ||
          showPurchaseListPopup ||
          showIndustrySwitcherPopup
      )
    );
    this.setTitleHeight();
    this.setPopupConfig();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.extendFooter) {
      this.setPopupConfig();
    }
  }

  setPopupConfig() {
    const classMap = {
      'with-footer': this.showFooter,
      'extend-footer': this.extendFooter,
      'no-padding': this.noPadding,
      'landscape-full-width': this.type === PopupTypes.Filters || this.type === PopupTypes.QuickSearch,
    };

    const classes = [
      'default-popup',
      ...Object.entries(classMap)
        .filter(([_, condition]) => condition)
        .map(([className]) => className),
    ];

    this.popupConfig = {
      class: classes.join(' '),
      width: 'auto',
      height: 'auto',
      popupPosition: {
        my: 'right bottom',
        at: 'right bottom',
        of: '#mainContentWrapper',
      },
    };
  }

  setTitleHeight(): void {
    setTimeout(() => {
      this.titleHeight = this.titleComponent?.titleText?.nativeElement?.offsetHeight;
    });
  }

  onExpandChange(fullScreen: boolean): void {
    this.fullScreen = fullScreen;
  }

  closePopup(): void {
    this.popupControlService.switchPopup(false, this.type);
  }
}
