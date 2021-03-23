import { Component, OnInit } from '@angular/core';
import { ProcurementListsFacade } from '@hcworkspace/hcui/procurement-lists/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'hcworkspace-procurement-lists',
  templateUrl: './procurement-lists.component.html',
  styleUrls: ['./procurement-lists.component.scss']
})
export class ProcurementListsComponent implements OnInit {

  isPanelOpen$: Observable<boolean>;

  constructor(private procurementListsFacade: ProcurementListsFacade) { }

  ngOnInit(): void {
    this.isPanelOpen$ = this.procurementListsFacade.isPanelOpen$;
  }

  openProcurementListsPanel() {
    this.procurementListsFacade.openSliderPanel();
  }

  closeProcurementListsPanel() {
    this.procurementListsFacade.closeSliderPanel();
  }

}
