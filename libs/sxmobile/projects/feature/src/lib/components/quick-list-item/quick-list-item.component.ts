import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { ProductItem } from '@hcworkspace/sxmobile/projects/model';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';

@Component({
  selector: 'mep-quick-list-item',
  templateUrl: './quick-list-item.component.html',
  styleUrl: './quick-list-item.component.scss',
})
export class QuickListItemComponent implements OnInit, OnDestroy {
  unsubscribe$ = new Subject<void>();
  selectedProduct: ProductItem;

  constructor(private projectsFacade: SxmobileProjectsFacade) {}

  ngOnInit() {
    this.projectsFacade.selectedProduct$.pipe(takeUntil(this.unsubscribe$)).subscribe((product) => {
      this.selectedProduct = product;
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
