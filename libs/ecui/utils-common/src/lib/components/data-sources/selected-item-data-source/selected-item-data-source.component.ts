import { Component, Input, Output, EventEmitter, ChangeDetectorRef, ChangeDetectionStrategy } from "@angular/core";
import { format } from "@grapecity/wijmo";

/**
 * Represents a data source that maintains a current selected item.
 */
@Component({
  // tslint:disable-next-line: component-selector
  selector: "selected-item-data-source",
  template: "",
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SelectedItemDataSourceComponent {

  constructor(private _cdr: ChangeDetectorRef) { }

  @Output() readonly itemSelected = new EventEmitter<any>();

  private _selectedItem: any | undefined
  @Input()
  set selectedItem(value: any | undefined) {
    this._selectedItem = value;
    this.itemSelected.emit(this._selectedItem);
    this._cdr.markForCheck();
  }
  get selectedItem(): any | undefined {
    return this._selectedItem;
  }

  private _items: any[];
  @Input()
  set items(value: any[]) {
    this._items = value;
    this._cdr.markForCheck();
  }
  get items(): any[] {
    return this._items;
  }

  // This makes no sense and it doesn't appear to be used anywhere.
  // How could you possibly write a predicate that knows which item is the one to be selected?
  select(predicate: (item: any) => boolean) {
    this.selectedItem = this.items.find(i => predicate(i));
  }

  onBlur() {
    this.itemSelected.emit(this._selectedItem);
    this._cdr.markForCheck();
  }
}
