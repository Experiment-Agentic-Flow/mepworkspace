import { Component, OnInit } from '@angular/core';
import { SupplyEntity, SupplyFacade, ViewSupply } from '@hcworkspace/electricaldomain/supply/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-supply-overview',
  templateUrl: './supply-overview.component.html',
  styleUrls: ['./supply-overview.component.scss'],
})
export class SupplyOverviewComponent implements OnInit{

  constructor(private readonly supplyFacade: SupplyFacade){
    this.supply$ = {} as Observable<ViewSupply>;

  }

  supply$ : Observable<ViewSupply|undefined|null>;


  ngOnInit(): void {
    if(this.supplyFacade.fetchedSupply$ !== null && this.supplyFacade.fetchedSupply$ !== undefined){
      this.supply$ = this.supplyFacade.fetchedSupply$;
    }
  }

  onUpdateSupplyName() : void{
    //dispatch action to update supply name
  }

  onUpdateSupplyDesc() : void{
    //dispatch action to update supply desc
  }
}

