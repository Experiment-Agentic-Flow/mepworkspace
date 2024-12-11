import { Component, Input } from '@angular/core';
import { Product, VirtualProduct } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-products-list',
  templateUrl: './products-list.component.html',
  styleUrl: './products-list.component.scss'
})
export class ProductsListComponent {
  @Input() items: Product[] = [];

  virtualItems: VirtualProduct[] = [];
  productListScrollService: any;

  // setVirtualItems(startIndex: number, endIndex: number) {
  //   this.virtualItems = [];
  //   for (let index = startIndex; index < endIndex; index++) {
  //     const row = this.productListScrollService.getRow(index);
  //     const col = this.productListScrollService.getCol(index);
  //     const offsetTop = this.productListScrollService.getOffsetTop(row);
  //     const offsetLeft = this.productListScrollService.getOffsetLeft(col);
  //     const data = this.items[index];
  //     if (data) {
  //       this.virtualItems.push({
  //         offsetTop,
  //         offsetLeft,
  //         data,
  //       });
  //     }
  //     this.loadNext(index);
  //   }
  // }

  // loadNext(index: number) {
  //   const nextItems = this.items.length === this.config.perPage ? this.config.perPage : this.items.length;
  //   const isLoadNext = index + 1 === nextItems && this.issetPages;

  //   if (isLoadNext) {
  //     this.isLoading = true;
  //     this.loadProducts.emit(true);
  //   }
  // }

}
