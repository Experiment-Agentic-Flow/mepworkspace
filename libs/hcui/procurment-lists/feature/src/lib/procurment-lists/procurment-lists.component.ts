import { Component, OnInit } from '@angular/core';
import { ProcurmentListsFacade } from '@hcworkspace/hcui/procurment-lists/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'hcworkspace-procurment-lists',
  templateUrl: './procurment-lists.component.html',
  styleUrls: ['./procurment-lists.component.scss']
})
export class ProcurmentListsComponent implements OnInit {

  isPanelOpen$: Observable<boolean>;

  constructor(private procurmentListsFacade: ProcurmentListsFacade) { }

  ngOnInit(): void {
    this.isPanelOpen$ = this.procurmentListsFacade.isPanelOpen$;
  }

  openProcurmentListsPanel() {
    this.procurmentListsFacade.openSliderPanel();
  }

  closeProcurmentListsPanel() {
    this.procurmentListsFacade.closeSliderPanel();
  }

}
