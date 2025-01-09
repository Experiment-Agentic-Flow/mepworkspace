import { Component, Input } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { MultiDownloadOptions } from '@hcworkspace/vendorweb3d/search/model';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { Product, ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-multi-download-toolbar',
  templateUrl: './multi-download-toolbar.component.html',
  styleUrl: './multi-download-toolbar.component.scss',
})
export class MultiDownloadToolbarComponent {
  @Input() selectedProducts: Product[];

  private unsubscribe$ = new Subject<void>();
  isDownloadExpanded: boolean = false;
  isAddDownloadsExpanded: boolean = false;
  multiDownloadOptions = MultiDownloadOptions;

  constructor(
    private downloadFilesFacade: Vendorweb3dDownloadFilesFacade,
    private searchFacade: Vendorweb3dSearchFacade
  ) {}

  download(downloadOption: string): void {
    console.log(downloadOption);
    this.isDownloadExpanded = false;
  }

  addToDownloads(downloadOption: string): void {
    const filteredItems = this.selectedProducts.filter((el) => el.fileTypes.includes(downloadOption));

    console.log(
      downloadOption,
      this.selectedProducts,
      filteredItems,
      this.populateSelectedFilesList(this.selectedProducts)
    );
    this.downloadFilesFacade.addDownloads(this.populateSelectedFilesList(this.selectedProducts));
    this.isAddDownloadsExpanded = false;
    this.searchFacade.clearSelectedProductsWithFiles();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  private populateSelectedFilesList(product: Product[]): ProductDetailsFile[] {
    const a: ProductDetailsFile[] = product.map((file) => ({
      id: file.id + file.fileTypes[0],
      fileName: file.description,
      image: file.image,
      fileType: file.fileTypes[0],
      productId: file.id,
      path: file.path,
    }));
    return a;
  }
}
