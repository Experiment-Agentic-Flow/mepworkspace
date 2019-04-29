import { Component, OnInit } from '@angular/core';
import { CosttypesFacade, CostCenter  } from '@hcworkspace/twine-persist';
import {  CostTypeDto } from '@hcworkspace/twine-persist';
import { CosttypeRowComponent } from '../costtype-row/costtype-row.component';

@Component({
  selector: 'hcworkspace-costtypetable',
  templateUrl: './costtypes.component.html',
  styleUrls: ['./costtypes.component.scss']
})
export class CosttypeTableComponent implements OnInit {

  costtypes = null;

  constructor(public costtypefacade:CosttypesFacade) { 
  }

  async ngOnInit() {
    this.costtypes = this.costtypefacade.allCosttypes$;
    this.costtypefacade.loadAllCostTypes();
  }

}
