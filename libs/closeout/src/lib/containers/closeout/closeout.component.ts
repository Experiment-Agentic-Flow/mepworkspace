import { Component, OnInit } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-closeout',
  templateUrl: './closeout.component.html',
  styleUrls: ['./closeout.component.css']
})
export class CloseoutComponent implements OnInit {
  laborTotals=null;

  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
    this.laborTotals = this.closeoutFacade.allLaborTotals$;
    this.closeoutFacade.loadAllLaborTotals('estimateId');
  }

}
