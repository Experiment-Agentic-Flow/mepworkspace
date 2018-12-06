import { Observable } from 'rxjs/internal/Observable';
import { ScheduleFittings } from '@hcworkspace/persist';
import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';


@Component({
  selector: 'mep-items-catalog',
  templateUrl: './items-catalog.component.html',
  styleUrls: ['./items-catalog.component.scss']
})
export class ItemsCatalogComponent implements OnInit {
  alive = true;
  @Input() scheduleFittings: Observable<ScheduleFittings>;
  @Output() fittingSelected: EventEmitter<string> = new EventEmitter();
  @Output() addItemToCatalog: EventEmitter<any> = new EventEmitter();
  showButtonsId = null;
  constructor() { }

  ngOnInit() {  }

  itemSelected(data) {
    this.fittingSelected.emit(data);
  }

  addItem(data) {
    this.fittingSelected.emit(data);
    this.addItemToCatalog.emit();
  }

  showButtons(id) {
    this.showButtonsId = id;
  }

  hideButtons(){
    this.showButtonsId = null;
  }

 
}
