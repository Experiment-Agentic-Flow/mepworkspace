import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ProductTileComponent } from './components/product-tile/product-tile.component';
import { DxButtonModule, DxDataGridModule, DxPopupModule } from 'devextreme-angular';
import { ProductPopupComponent } from './components/product-popup/product-popup.component';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { PopupFilesComponent } from './components/base-modal/popup-files/popup-files.component';
import { PopupActionsComponent } from './components/base-modal/popup-actions/popup-actions.component';
import { PopupTitleComponent } from './components/base-modal/popup-title/popup-title.component';
import { SearchBarComponent } from './components/search-bar/search-bar.component';
import { FormsModule } from '@angular/forms';
import { BasePopupComponent } from './components/base-modal/base-popup.component';
import { DownloadListPopupComponent } from './components/download-list-popup/download-list-popup.component';

@NgModule({
  imports: [CommonModule, FormsModule, DxButtonModule, DxDataGridModule, DxPopupModule, DxiColumnModule, DxoSelectionModule],
  declarations: [
    ProductTileComponent,
    SearchBarComponent,
    ProductPopupComponent,
    PopupFilesComponent,
    PopupActionsComponent,
    PopupTitleComponent,
    BasePopupComponent,
    DownloadListPopupComponent
  ],
  exports: [ProductTileComponent, SearchBarComponent, ProductPopupComponent, BasePopupComponent, DownloadListPopupComponent],
})
export class Vendorweb3dSharedFeatureModule {}
