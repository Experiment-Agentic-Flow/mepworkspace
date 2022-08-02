import { Directive, Input, ElementRef, OnChanges, SimpleChanges } from '@angular/core';
import { TextInputBase } from './text-input-base';

/**
 * Allows the association of an object to a text input, representing a selected item.
 */
@Directive({
  // tslint:disable-next-line: directive-selector
  selector: '[text-input-selected-item]',
  exportAs: 'text-input-selected-item'
})
export class TextInputSelectedItemDirective extends TextInputBase implements OnChanges {
  private _selectedItem: any;
  private _formatter: (value: any) => string;

  constructor(hostElement: ElementRef) {
    super(hostElement);
  }

  ngOnChanges(changes: SimpleChanges) {
    const item = changes.selectedItem;
    if (item) {
      this._hostElement.value = this.formatter(item.currentValue);
      this._hostElement.dispatchEvent(
        new KeyboardEvent('keypress', {
          bubbles: true,
          key: 'a'
        })
      );
    }
  }

  @Input('text-input-selected-item')
  set selectedItem(value: any) {
    this._selectedItem = value;
  }

  @Input('text-input-selected-item-formatter')
  set formatter(value: (value: any) => string) {
    this._formatter = value;
  }
  get formatter(): (value: any) => string {
    if (this._formatter) return this._formatter;

    return this.defaultFormatter;
  }

  /**
   * A default formatter that simply returns the string representation of the value.
   * @param value The value to format.
   */
  private defaultFormatter(value: any): string {
    if (value) return value.toString();

    return '';
  }
}
