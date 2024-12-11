import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SupplyEntity, SupplyFacade, ViewSupply, setSupplyDesc, setSupplyName } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoDirective } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { Observable } from 'rxjs';

defineCustomElements();

@Component({
  selector: 'mep-supply-overview',
  templateUrl: './supply-overview.component.html',
  styleUrls: ['./supply-overview.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, TranslocoDirective],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class SupplyOverviewComponent implements OnInit{
  supply$ : Observable<ViewSupply|undefined|null>;
  constructor(private readonly supplyFacade: SupplyFacade, private readonly store: Store<SupplyEntity>){
    this.supply$ = {} as Observable<ViewSupply>;
  }

  ngOnInit(): void {
    if(this.supplyFacade.fetchedSupply$ !== null && this.supplyFacade.fetchedSupply$ !== undefined){
      this.supply$ = this.supplyFacade.fetchedSupply$;
    }
  }

  onUpdateSupplyName(supplyName : string) : void{
    this.store.dispatch(setSupplyName({ supplyName}));
  }

  onUpdateSupplyDesc(supplyDesc: string) : void{
    this.store.dispatch(setSupplyDesc({supplyDesc}));
  }
}

