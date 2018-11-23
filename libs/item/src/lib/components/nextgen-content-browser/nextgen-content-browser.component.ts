import { Component, OnInit } from '@angular/core';
import { ItemService, CatalogFolder, ConsumerSchedule } from '@hcworkspace/persist';

@Component({
  selector: 'mep-nextgen-content-browser',
  templateUrl: './nextgen-content-browser.component.html',
  styleUrls: ['./nextgen-content-browser.component.scss']
})
export class NextgenContentBrowserComponent implements OnInit {
  
  catalog = this.itemService.getNextGenCatalog();

  constructor(private itemService: ItemService) { }

  ngOnInit() {
  }

  selectItem(e) {
    const selected : CatalogFolder = e.itemData;
    if (selected.schedules.length > 0) {
      const schedule : ConsumerSchedule = selected.schedules[0];
      this.itemService.scheduleSelected(schedule.id);
    }
  }

}





