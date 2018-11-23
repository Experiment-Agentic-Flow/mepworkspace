import { Observable } from 'rxjs/internal/Observable';
import { ScheduleFittings, Fitting } from '@hcworkspace/persist';
import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-items-catalog',
  templateUrl: './items-catalog.component.html',
  styleUrls: ['./items-catalog.component.scss']
})
export class ItemsCatalogComponent implements OnInit {

  @Input() scheduleFittings: Observable<ScheduleFittings>;
  @Output() fittingSelected: EventEmitter<string> = new EventEmitter();

  constructor() { }

  ngOnInit() {  }

  itemSelected(e) {
    const fitting: Fitting = e.itemData;
    this.fittingSelected.emit(fitting.fittingEntryId);
  }
}
