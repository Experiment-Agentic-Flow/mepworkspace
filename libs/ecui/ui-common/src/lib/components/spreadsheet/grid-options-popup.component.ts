import { Component, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';
import { TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';

export enum RowHeight {
  thin = "thin",
  medium = "medium",
  tall = "tall"
}

export class GridOptions {
  rowHeight: RowHeight = RowHeight.medium;
}

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'grid-options-popup',
  templateUrl: './grid-options-popup.component.html',
  styleUrls: [
    '../modals/bs-modal.css'
  ],
  standalone: false
})
export class GridOptionsPopupComponent implements OnDestroy {
  private _gridOptions: GridOptions = new GridOptions();
  @Input() 
  set gridOptions(options: GridOptions) {
    this._gridOptions = GridOptionsPopupComponent.deepCopy(options);
  }
  get gridOptions() {
    return this._gridOptions;
  }

  @Output() close = new EventEmitter<GridOptions>();

  private translationLanguageChanged: TranslationLanguageChanged;

  okText = "OK";
  cancelText = "Cancel";
  titleText = "Grid Options";
  rowHeightText = "Row Height";
  thinText = "Thin";
  mediumText = "Medium";
  tallText = "Tall";
  rowHeightThinEnum = RowHeight.thin.toString();
  rowHeightMediumEnum = RowHeight.medium.toString();
  rowHeightTallEnum = RowHeight.tall.toString();

  constructor(public translation: TranslocoService) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.loadTranslations();
  }

  loadTranslations() {
    this.okText = this.translation.translate("okButton");
    this.cancelText = this.translation.translate("cancelButton");
    this.titleText = this.translation.translate("gridOptions.gridOptions");
    this.rowHeightText = this.translation.translate("gridOptions.rowHeight");
    this.thinText = this.translation.translate("gridOptions.thin");
    this.mediumText = this.translation.translate("gridOptions.medium");
    this.tallText = this.translation.translate("gridOptions.tall");
  }

  languageChanged() {
    this.loadTranslations();
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
  }

  changeRowHeight(height: string) {
    if (height === this.rowHeightThinEnum)
      this.gridOptions.rowHeight = RowHeight.thin;
    else if (height === this.rowHeightMediumEnum)
      this.gridOptions.rowHeight = RowHeight.medium;
    else if (height === this.rowHeightTallEnum)
      this.gridOptions.rowHeight = RowHeight.tall;
  }

  onOk() {
    this.close.emit(this.gridOptions);
  }

  onCancel() {
    this.close.emit(undefined);
  }

  onKeyDown(event: KeyboardEvent) {
    switch (event.key) {
      case KeyboardEventKey.Enter:
        this.onOk();
        break;

      case KeyboardEventKey.Escape:
        this.onCancel();
        break;
    }
  }

  static deepCopy<T>(source: T): T {
    return Array.isArray(source)
    ? source.map(item => this.deepCopy(item))
    : source instanceof Date
    ? new Date(source.getTime())
    : source && typeof source === 'object'
    ? Object.getOwnPropertyNames(source).reduce((o, prop) => {
       Object.defineProperty(o, prop, Object.getOwnPropertyDescriptor(source, prop));
       o[prop] = this.deepCopy(source[prop]);
       return o;
       }, Object.create(Object.getPrototypeOf(source)))
    : source as T;
  }

}