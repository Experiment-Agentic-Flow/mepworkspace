import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { CatalogFolder, ConsumerSchedule } from '@hcworkspace/persist';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-nextgen-content-browser',
  templateUrl: './nextgen-content-browser.component.html',
  styleUrls: ['./nextgen-content-browser.component.scss']
})
export class NextgenContentBrowserComponent implements OnInit {

  @Input() catalog: Observable<CatalogFolder[]>;
  @Output() scheduleSelected: EventEmitter<string> = new EventEmitter();
  
  constructor() { }

  ngOnInit() {
  }

  selectItem(e) {
    const selected : CatalogFolder = e.itemData;
    if (selected.schedules.length > 0) {
      const schedule : ConsumerSchedule = selected.schedules[0];
      this.scheduleSelected.emit(schedule.id);
    }
  }

}





