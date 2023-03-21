import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-alternate-list-grid',
  templateUrl: './alternate-list-grid.component.html',
  styleUrls: ['./alternate-list-grid.component.scss']
})
export class AlternateListGridComponent {
  
  @Input() crossReferencePopUpData:any;
  @Output() showAddItemView=new EventEmitter();

  constructor() {}

  onAddItemClick(): void {
    this.showAddItemView.emit(true)
  }

  getAlternateItemsCount() {
   return this.crossReferencePopUpData?.altItems.length
  }
}
