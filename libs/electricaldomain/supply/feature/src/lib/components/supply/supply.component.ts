import { Component, OnInit } from '@angular/core';
import { SupplyEntity, SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { takeUntil } from 'rxjs';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-supply',
  templateUrl: './supply.component.html',
  styleUrls: ['./supply.component.scss'],
})
export class SupplyComponent implements OnInit {
  constructor(private supplyFacade: SupplyFacade) {
    this.supplies = [];
  }

  supplies: SupplyEntity[];
  private ngUnSubscribe = new Subject();
  ngOnInit(): void {
    this.supplyFacade.allSupply$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(supplies => {
      this.supplies = supplies;
    });
  }
}
