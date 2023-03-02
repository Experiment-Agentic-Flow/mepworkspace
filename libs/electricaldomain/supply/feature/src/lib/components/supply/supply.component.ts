import { Component, OnInit } from '@angular/core';
import { SupplyEntity, SupplyFacade, addSupply, selectSupply } from '@hcworkspace/electricaldomain/supply/data-access';
import { Subject } from 'rxjs';
import { Store } from '@ngrx/store';

@Component({
  selector: 'mep-supply',
  templateUrl: './supply.component.html',
  styleUrls: ['./supply.component.scss'],
})
export class SupplyComponent implements OnInit {
  constructor(private supplyFacade: SupplyFacade,
    private readonly store: Store) {
    this.supplies = [];
  }

  supplies: SupplyEntity[];
  selectedSupply: SupplyEntity | undefined;
  private ngUnSubscribe = new Subject();
  ngOnInit(): void {
    this.supplyFacade.allSupply$.pipe().subscribe(supplies => {
      this.supplies = supplies;
    });
    this.supplyFacade.selectedSupply$.pipe().subscribe(supply => {
      this.selectedSupply = supply;
    });
  }

  addSupply(newId: string,newName: string): void {
    this.store.dispatch(addSupply({supply: {id: newId, name: newName}}));
  }

  selectSupply(id: string | number): void {
    this.store.dispatch(selectSupply({supplyId: id}));
  }
}
