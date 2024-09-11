import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ProductTileComponent } from './components/product-tile/product-tile.component';
import { ProductListScrollService } from './services/product/product-list-scroll.service';

@NgModule({
  imports: [CommonModule],
  declarations: [ProductTileComponent],
  exports: [ProductTileComponent],
  providers: [ProductListScrollService]
})
export class Vendorweb3dCommonModule {}
