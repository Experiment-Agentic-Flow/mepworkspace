import { Injectable } from '@angular/core';
import { ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';

@Injectable({
  providedIn: 'root',
})
export class ProductSelectionService {
  selectedProductsPerPage: Record<number, Set<number>> = {};

  addToSelectedProductsPerPage(productId: number, pageNumber: number): void {
    if (!this.selectedProductsPerPage[pageNumber]) {
      this.selectedProductsPerPage[pageNumber] = new Set();
    }

    this.selectedProductsPerPage[pageNumber].add(productId);
  }

  removeFromSelectedProductsPerPage(productId: number, pageNumber: number): void {
    this.selectedProductsPerPage[pageNumber]?.delete(productId);
  }

  selectAllProductsOnPage(productIds: number[], pageNumber: number) {
    this.selectedProductsPerPage[pageNumber] = new Set(productIds);
  }

  deselectAllProductsOnPage(pageNumber: number) {
    this.selectedProductsPerPage[pageNumber]?.clear();
  }

  clearSelectedProductsPerPage() {
    this.selectedProductsPerPage = {};
  }

  getProductsPageSelectionState(products: ProductDetails[], pageNumber: number) {
    const size = this.selectedProductsPerPage[pageNumber]?.size;

    return !size ? false : size < products.length ? null : true;
  }

  removeItemsFromAllPages(itemsToRemove: number[]): void {
    Object.values(this.selectedProductsPerPage).forEach((pageSet) => {
      itemsToRemove.forEach((item) => pageSet.delete(item));
    });
  }

  isSelected(productId: number, pageNumber: number): boolean {
    return this.selectedProductsPerPage[pageNumber]?.has(productId) ?? false;
  }
}
