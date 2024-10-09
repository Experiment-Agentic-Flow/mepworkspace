import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ProductTileComponent } from './components/product-tile/product-tile.component';
import {
  DxButtonModule,
  DxDataGridModule,
  DxDropDownButtonModule,
  DxPopupModule,
  DxTabsModule,
  DxToastModule,
} from 'devextreme-angular';
import { ProductPopupComponent } from './components/product-popup/product-popup.component';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { ProductPopupFilesComponent } from './components/product-popup/product-popup-files/product-popup-files.component';
import { ProductPopupActionsComponent } from './components/product-popup/product-popup-actions/product-popup-actions.component';
import { ProductPopupTitleComponent } from './components/product-popup/product-popup-title/product-popup-title.component';
import { SearchBarComponent } from './components/search-bar/search-bar.component';
import { FormsModule } from '@angular/forms';
import { BasePopupComponent } from './components/base-popup/base-popup.component';
import { UserSettingsComponent } from './components/user-settings/user-settings.component';
import { SignInPopupComponent } from './components/sign-in-popup/sign-in-popup.component';
import { DownloadsPopupComponent } from './components/downloads-popup/downloads-popup.component';
import { DownloadsPopupTitleComponent } from './components/downloads-popup/downloads-popup-title/downloads-popup-title.component';
import { DownloadsPopupActionsComponent } from './components/downloads-popup/downloads-popup-actions/downloads-popup-actions.component';
import { ToastComponent } from './components/toast/toast.component';
import { DownloadsFilesComponent } from './components/downloads-popup/downloads-files/downloads-files.component';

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
    DxTabsModule,
    DxToastModule
  ],
  declarations: [
    ProductTileComponent,
    SearchBarComponent,
    ProductPopupComponent,
    ProductPopupFilesComponent,
    ProductPopupActionsComponent,
    ProductPopupTitleComponent,
    BasePopupComponent,
    UserSettingsComponent,
    DownloadsPopupComponent,
    SignInPopupComponent,
    DownloadsPopupTitleComponent, 
    DownloadsPopupActionsComponent,
    DownloadsFilesComponent,
    ToastComponent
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
