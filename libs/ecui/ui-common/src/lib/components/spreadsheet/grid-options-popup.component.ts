import { Component, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';
import { TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';

export enum RowHeight {
  small = "small",
  medium = "medium",
  large = "large"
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
  ]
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

  okText = "Ok";
  cancelText = "Cancel";
  titleText = "Grid Options";
  spreadsheetRowHeightText = "Row Height";
  smallText = "Small";
  mediumText = "Medium";
  largeText = "Large";

  constructor(public translation: TranslocoService) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.loadTranslations();
  }

  loadTranslations() {
    //this.okText = this.translation.translate("ok");
    //this.cancelText = this.translation.translate("cancel");
  }

  languageChanged() {
    this.loadTranslations();
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
  }

  changeRowHeight(event) {
    if (event.target.id === "small-row-height")
      this.gridOptions.rowHeight = RowHeight.small;
    else if (event.target.id === "medium-row-height")
      this.gridOptions.rowHeight = RowHeight.medium;
    else if (event.target.id === "large-row-height")
      this.gridOptions.rowHeight = RowHeight.large;
  }

  onOk() {
    this.close.emit(this.gridOptions);
  }

  onCancel() {
    this.close.emit(undefined);
  }

  onKeyUp(event: KeyboardEvent) {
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