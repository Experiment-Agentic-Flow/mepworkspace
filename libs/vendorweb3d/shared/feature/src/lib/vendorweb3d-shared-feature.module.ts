import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ProductTileComponent } from './components/product-tile/product-tile.component';
import {
  DxButtonModule,
  DxCheckBoxModule,
  DxDataGridModule,
  DxDropDownButtonModule,
  DxPopupModule,
} from 'devextreme-angular';
import { ProductPopupComponent } from './components/product-popup/product-popup.component';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { PopupFilesComponent } from './components/popup-files/popup-files.component';
import { PopupActionsComponent } from './components/popup-actions/popup-actions.component';
import { PopupTitleComponent } from './components/popup-title/popup-title.component';
import { SearchBarComponent } from './components/search-bar/search-bar.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BasePopupComponent } from './components/base-popup/base-popup.component';
import { DownloadListPopupComponent } from './components/download-list-popup/download-list-popup.component';
import { UserSettingsComponent } from './components/user-settings/user-settings.component';
import { DownloadHistoryPopupComponent } from './components/download-history-popup/download-history-popup.component';
import { SignInPopupComponent } from './components/sign-in-popup/sign-in-popup.component';
import { RouteFolderPopupComponent } from './components/route-folder-popup/route-folder-popup.component';
import { RouteFolderPopupTitleComponent } from './components/route-folder-popup/route-folder-popup-title/route-folder-popup-title.component';
import { RouteFolderPopupFooterComponent } from './components/route-folder-popup/route-folder-popup-footer/route-folder-popup-footer.component';
import { GeneralPageHeaderComponent } from './components/general-page-header/general-page-header.component';
import { ToolbarComponent } from './components/toolbar/toolbar.component';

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
    DxCheckBoxModule,
    ReactiveFormsModule,
    RouterModule
  ],
  declarations: [
    ProductTileComponent,
    SearchBarComponent,
    ProductPopupComponent,
    PopupFilesComponent,
    PopupActionsComponent,
    PopupTitleComponent,
    BasePopupComponent,
    DownloadListPopupComponent,
    UserSettingsComponent,
    DownloadHistoryPopupComponent,
    SignInPopupComponent,
    RouteFolderPopupComponent,
    RouteFolderPopupTitleComponent,
    RouteFolderPopupFooterComponent,
    GeneralPageHeaderComponent,
    ToolbarComponent
  ],
  exports: [
    ProductTileComponent,
    SearchBarComponent,
    ProductPopupComponent,
    BasePopupComponent,
    DownloadListPopupComponent,
    UserSettingsComponent,
    DownloadHistoryPopupComponent,
    SignInPopupComponent,
    RouteFolderPopupComponent,
    GeneralPageHeaderComponent,
    ToolbarComponent
  ],
})
export class Vendorweb3dSharedFeatureModule {}
