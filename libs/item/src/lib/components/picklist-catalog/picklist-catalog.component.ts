import { takeWhile } from 'rxjs/operators';
import { FittingDetail } from '@hcworkspace/persist';
import { Component, OnInit, Input, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-picklist-catalog',
  templateUrl: './picklist-catalog.component.html',
  styleUrls: ['./picklist-catalog.component.scss']
})
export class PicklistCatalogComponent implements OnInit, OnDestroy {

  @Input() fitting: Observable<FittingDetail>;
  alive: boolean;
  selectedFitting: FittingDetail;

  constructor() {
    this.alive = true;
   }

  ngOnInit() {
    this.initShoppingCart();
  }

  initShoppingCart() {
    this.fitting.pipe( takeWhile( () => this.alive  )   ).subscribe( data => {
      this.selectedFitting = data;
    })
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
