import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ProductTileComponent } from './components/product-tile/product-tile.component';
import {
  DxButtonModule,
  DxDataGridModule,
  DxDropDownButtonModule,
  DxPopupModule,
  DxTabPanelModule,
} from 'devextreme-angular';
import { ProductPopupComponent } from './components/product-popup/product-popup.component';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { PopupFilesComponent } from './components/popup-files/popup-files.component';
import { PopupActionsComponent } from './components/popup-actions/popup-actions.component';
import { PopupTitleComponent } from './components/popup-title/popup-title.component';
import { SearchBarComponent } from './components/search-bar/search-bar.component';
import { FormsModule } from '@angular/forms';
import { BasePopupComponent } from './components/base-popup/base-popup.component';
import { DownloadListComponent } from './components/download-list/download-list.component';
import { UserSettingsComponent } from './components/user-settings/user-settings.component';
import { DownloadHistoryComponent } from './components/download-history/download-history.component';
import { SignInPopupComponent } from './components/sign-in-popup/sign-in-popup.component';
import { DownloadsPopupComponent } from './components/downloads-popup/downloads-popup.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    DxButtonModule,
    DxDataGridModule,
    DxPopupModule,
    DxiColumnModule,
    DxoSelectionModule,
    DxDropDownButtonModule,
    DxTabPanelModule,
  ],
  declarations: [
    ProductTileComponent,
    SearchBarComponent,
    ProductPopupComponent,
    PopupFilesComponent,
    PopupActionsComponent,
    PopupTitleComponent,
    BasePopupComponent,
    DownloadListComponent,
    UserSettingsComponent,
    DownloadHistoryComponent,
    DownloadsPopupComponent,
    SignInPopupComponent,
  ],
  exports: [
    ProductTileComponent,
    SearchBarComponent,
    ProductPopupComponent,
    BasePopupComponent,
    UserSettingsComponent,
    DownloadsPopupComponent,
    SignInPopupComponent,
  ],
})
export class Vendorweb3dSharedFeatureModule {}
