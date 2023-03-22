import { Component, OnInit } from '@angular/core';
import { SupplyEntity, SupplyFacade, addSupply, selectSupply, deleteSupply, initializeSupply, updateSupply, ViewSupply } from '@hcworkspace/electricaldomain/supply/data-access';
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
  acquiredSupply: SupplyEntity | undefined;
  private ngUnSubscribe = new Subject();
  ngOnInit(): void {
    this.supplyFacade.allSupply$.pipe().subscribe(supplies => {
      this.supplies = supplies;
    });
    this.supplyFacade.selectedSupply$.pipe().subscribe(supply => {
      this.selectedSupply = supply;
    });
  }

  // addSupply(newId: string,newName: string): void {
  //   this.store.dispatch(addSupply({supply: {supplyId: newId, name: newName, projectId: '', loading: false, supplyOptions: null, viewSupply: null }}));
  // }

  // deleteSupply(id: string): void {
  //   this.store.dispatch(deleteSupply({supply: {supplyId: id, name: '', projectId: '', loading: false, supplyOptions: null, viewSupply: null }}));
  // }

  selectSupply(id: string | number): void {
    this.store.dispatch(selectSupply({supplyId: id}));
  }

  initializeSupply(prjId: string, supId: string): void {
    this.store.dispatch(initializeSupply({projectId: prjId, supplyId: supId}));
  }

  saveSupply(projectId: string, supplyId: string, description: string): void {
    const supply : ViewSupply = {
id: supplyId,
description: description
    }
    this.store.dispatch(updateSupply({projectId: projectId, supplyId: supplyId, viewSupply: supply}))
  }

  // initializeSupply(prjId: string, supId: string): SupplyEntity {
  //   return initializeSupply({projectId: prjId, supplyId: supId});
  // }
}
