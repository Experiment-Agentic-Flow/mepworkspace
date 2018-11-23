import { Observable } from 'rxjs/internal/Observable';
import { ItemService, ScheduleFittings, Fitting } from '@hcworkspace/persist';
import { Component, OnInit } from '@angular/core';
import { flatMap } from 'rxjs/operators';

@Component({
  selector: 'mep-items-catalog',
  templateUrl: './items-catalog.component.html',
  styleUrls: ['./items-catalog.component.scss']
})
export class ItemsCatalogComponent implements OnInit {

  scheduleFittings: Observable<ScheduleFittings>;

  constructor(private itemsService: ItemService) { }

  ngOnInit() {

    this.scheduleFittings = this.itemsService.onScheduleSelected.pipe(
      flatMap(id => {
        return this.itemsService.getSchedule(id)
      })
    );
  }

  itemSelected(e) {
    const fitting: Fitting = e.itemData;
    this.itemsService.fittingSelected(fitting.fittingEntryId);
  }
}
