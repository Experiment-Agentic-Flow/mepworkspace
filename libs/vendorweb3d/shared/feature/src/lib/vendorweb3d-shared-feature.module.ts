import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ProductTileComponent } from './components/product-tile/product-tile.component';
import { SearchBarComponent } from './components/search-bar/search-bar.component';
import { FormsModule } from '@angular/forms';

@NgModule({
  imports: [CommonModule, FormsModule],
  declarations: [ProductTileComponent, SearchBarComponent],
  exports: [ProductTileComponent, SearchBarComponent],
})
export class Vendorweb3dSharedFeatureModule {}
