import { Directive, HostListener, ContentChild } from '@angular/core';
import { DxListComponent } from 'devextreme-angular';

@Directive({
  selector: '[listViewDirective]'
})
export class ListViewDirective {
  @ContentChild(DxListComponent, { static: false })
  listView: DxListComponent;

  private selectedItemData: string;
  private readonly stringEmpty: string = '';

  constructor() {}

  @HostListener('onItemClick', ['$event']) onItemClick(event) {
    if (this.listView) {
      if (event.itemData.selectedItemValue) {
        this.selectedItemData = event.itemData.selectedItemValue;
      } else {
        this.selectedItemData = this.stringEmpty;
      }
      this.setSearchBarText();
    }
  }

  @HostListener('onInitialized') onInitialized() {
    this.listView.searchEditorOptions.placeholder = 'Search/select';
  }

  private setSearchBarText() {
    this.listView.searchEditorOptions = {
      text: this.selectedItemData
    };

    this.listView.searchValue = this.selectedItemData;
  }
}
