import { Observable } from 'rxjs/internal/Observable';
import { ScheduleFittings, FittingCatalog } from '@hcworkspace/persist';
import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';


@Component({
  selector: 'mep-items-catalog',
  templateUrl: './items-catalog.component.html',
  styleUrls: ['./items-catalog.component.scss']
})
export class ItemsCatalogComponent implements OnInit {
  alive = true;
  @Input() scheduleFittings: Observable<ScheduleFittings>;
  @Output() fittingSelected: EventEmitter<FittingCatalog> = new EventEmitter();

  showButtonsId = null;
  constructor() { }

  ngOnInit() {  }

  itemSelected(data) {

    const fittingCatalog: FittingCatalog  = { fittingEntryId: data.fittingEntryId,
      fittingIDNumber: data.fittingIDNumber,
      longDescription:  data.longDescription,
      imageBase64: data.imageBase64,
      addToCatalog: false,
      removeFromCatalog:  false};

      this.fittingSelected.emit(fittingCatalog);
  }

  addItem(data) {

    const fittingCatalog: FittingCatalog  = { 
      fittingEntryId: data.fittingEntryId,
      fittingIDNumber: data.fittingIDNumber,
      longDescription:  data.longDescription,
      imageBase64: data.imageBase64,
      addToCatalog: true,
      removeFromCatalog:  false
    };
    
    this.fittingSelected.emit(fittingCatalog);
  }

  showButtons(id) {
    this.showButtonsId = id;
  }

  hideButtons(){
    this.showButtonsId = null;
  }

 
}
