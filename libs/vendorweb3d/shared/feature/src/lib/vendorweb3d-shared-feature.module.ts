import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ProductTileComponent } from './components/product-tile/product-tile.component';
import { DxButtonModule, DxDataGridModule, DxPopupModule } from 'devextreme-angular';
import { ProductPopupComponent } from './components/product-popup/product-popup.component';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { ProductPopupInfoComponent } from './components/product-popup/product-popup-info/product-popup-info.component';
import { ProductPopupFilesComponent } from './components/product-popup/product-popup-files/product-popup-files.component';
import { ProductPopupActionsComponent } from './components/product-popup/product-popup-actions/product-popup-actions.component';
import { ProductPopupTitleComponent } from './components/product-popup/product-popup-title/product-popup-title.component';

@NgModule({
  imports: [CommonModule, DxButtonModule, DxDataGridModule, DxPopupModule, DxiColumnModule, DxoSelectionModule],
  declarations: [
    ProductTileComponent,
    ProductPopupComponent,
    ProductPopupInfoComponent,
    ProductPopupFilesComponent,
    ProductPopupActionsComponent,
    ProductPopupTitleComponent,
  ],
  exports: [ProductTileComponent, ProductPopupComponent],
})
export class Vendorweb3dSharedFeatureModule {}
