import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ProductTileComponent } from './components/product-tile/product-tile.component';
import {
  DxButtonModule,
  DxTabsModule,
  DxToastModule,
  DxCheckBoxModule,
  DxDataGridModule,
  DxDropDownButtonModule,
  DxDropDownBoxModule,
  DxPopupModule,
  DxLoadIndicatorModule,
  DxTextBoxModule,
  DxTooltipModule,
  DxTagBoxModule,
  DxTextAreaModule,
  DxDateRangeBoxModule,
} from 'devextreme-angular';
import { ProductPopupComponent } from './components/product-popup/product-popup.component';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { ProductPopupFilesComponent } from './components/product-popup/product-popup-files/product-popup-files.component';
import { ProductPopupActionsComponent } from './components/product-popup/product-popup-actions/product-popup-actions.component';
import { ProductPopupTitleComponent } from './components/product-popup/product-popup-title/product-popup-title.component';
import { SearchBarComponent } from './components/search-bar/search-bar.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BasePopupComponent } from './components/base-popup/base-popup.component';
import { UserSettingsComponent } from './components/user-settings/user-settings.component';
import { SignInPopupComponent } from './components/sign-in-popup/sign-in-popup.component';
import { DownloadsPopupComponent } from './components/downloads-popup/downloads-popup.component';
import { DownloadsPopupTitleComponent } from './components/downloads-popup/downloads-popup-title/downloads-popup-title.component';
import { DownloadsPopupActionsComponent } from './components/downloads-popup/downloads-popup-actions/downloads-popup-actions.component';
import { ToastComponent } from './components/toast/toast.component';
import { DownloadsFilesComponent } from './components/downloads-popup/downloads-files/downloads-files.component';
import { RouteFolderPopupComponent } from './components/route-folder-popup/route-folder-popup.component';
import {
  RouteFolderPopupTitleComponent
 } from './components/route-folder-popup/route-folder-popup-title/route-folder-popup-title.component';
import {
  RouteFolderPopupFooterComponent
 } from './components/route-folder-popup/route-folder-popup-footer/route-folder-popup-footer.component';
import { GeneralPageHeaderComponent } from './components/general-page-header/general-page-header.component';
import { FormatFileSizePipe } from './pipes/format-file-size.pipe';
import { HistoryFilesComponent } from './components/downloads-popup/history-files/history-files.component';
import { DisclaimerPopupComponent } from './components/disclaimer-popup/disclaimer-popup.component';
import { DisclaimerPopupTitleComponent } from './components/disclaimer-popup/disclaimer-popup-title/disclaimer-popup-title.component';
import { DisclaimerPopupContentComponent } from './components/disclaimer-popup/disclaimer-popup-content/disclaimer-popup-content.component';
import { GuestPopupComponent } from './components/guest-popup/guest-popup.component';
import { GuestPopupTitleComponent } from './components/guest-popup/guest-popup-title/guest-popup-title.component';
import { GuestPopupFormComponent } from './components/guest-popup/guest-popup-form/guest-popup-form.component';
import { ImageFallbackDirective } from './directives/image-fallback.directive';
import { CheckTruncationDirective } from './directives/check-truncation.directive';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SplitCamelCasePipe } from './pipes/split-camel-case.pipe';
import { FileReplacementPopupComponent } from './components/file-replacement-popup/file-replacement-popup.component';
import {
  FileReplacementPopupTitleComponent
 } from './components/file-replacement-popup/file-replacement-popup-title/file-replacement-popup-title.component';
import {
  FileReplacementPopupActionsComponent
 } from './components/file-replacement-popup/file-replacement-popup-actions/file-replacement-popup-actions.component';
import { HomeBreadcrumbComponent } from './components/home-breadcrumb/home-breadcrumb.component';
import { SkeletonImageLoaderComponent } from './components/skeleton-image-loader/skeleton-image-loader.component';
import { NavbarIconComponent } from './components/navbar-icon/navbar-icon.component';
import { ConfirmDownloadPopupComponent } from './components/confirm-download-popup/confirm-download-popup.component';
import {
  ConfirmDownloadPopupActionsComponent
 } from './components/confirm-download-popup/confirm-download-popup-actions/confirm-download-popup-actions.component';
import {
  ConfirmDownloadPopupTitleComponent
 } from './components/confirm-download-popup/confirm-download-popup-title/confirm-download-popup-title.component';
import { ReportFittingIssuesPopupComponent } from './components/report-fitting-issues-popup/report-fitting-issues-popup.component';
import {
  ReportFittingIssuesPopupTitleComponent
} from './components/report-fitting-issues-popup/report-fitting-issues-popup-title/report-fitting-issues-popup-title.component';
import {
  ReportFittingIssuesPopupFormComponent
} from './components/report-fitting-issues-popup/report-fitting-issues-popup-form/report-fitting-issues-popup-form.component';
import { RequestStatusPopupComponent } from './components/request-status-popup/request-status-popup.component';
import {
  RequestStatusPopupTitleComponent
 } from './components/request-status-popup/request-status-popup-title/request-status-popup-title.component';
import {
  RequestStatusPopupGridComponent
 } from './components/request-status-popup/request-status-popup-grid/request-status-popup-grid.component';
import { FittingIssueStatusIconPipe } from './pipes/fitting-issue-status-icon.pipe';
import { FittingIssueStatusClassPipe } from './pipes/fitting-issue-status-class.pipe';
import { FittingIssueTypesPipe } from './pipes/fitting-issue-types.pipe';
import { ToggleButtonComponent } from './components/toggle-button/toggle-button.component';
import { DownloadDropdownComponent } from './components/download-dropdown/download-dropdown.component';
import { DownloadInProgressPopupComponent } from './components/download-inprogress-popup/download-inprogress-popup.component';
import { HighlightTextPipe } from './pipes/highlight-text.pipe';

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
    DxToastModule,
    DxCheckBoxModule,
    DxLoadIndicatorModule,
    ReactiveFormsModule,
    RouterModule,
    FormatFileSizePipe,
    DxTextBoxModule,
    SharedUserInterfaceMepSpinnerModule,
    SplitCamelCasePipe,
    FittingIssueStatusIconPipe,
    FittingIssueStatusClassPipe,
    FittingIssueTypesPipe,
    HighlightTextPipe,
    DxTooltipModule,
    DxTagBoxModule,
    DxTextAreaModule,
    DxDateRangeBoxModule,
    DxDropDownBoxModule,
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
    HistoryFilesComponent,
    ToastComponent,
    SignInPopupComponent,
    RouteFolderPopupComponent,
    RouteFolderPopupTitleComponent,
    RouteFolderPopupFooterComponent,
    GeneralPageHeaderComponent,
    DisclaimerPopupComponent,
    DisclaimerPopupTitleComponent,
    DisclaimerPopupContentComponent,
    GuestPopupComponent,
    GuestPopupTitleComponent,
    GuestPopupFormComponent,
    ImageFallbackDirective,
    CheckTruncationDirective,
    FileReplacementPopupComponent,
    FileReplacementPopupTitleComponent,
    FileReplacementPopupActionsComponent,
    HomeBreadcrumbComponent,
    SkeletonImageLoaderComponent,
    NavbarIconComponent,
    ConfirmDownloadPopupComponent,
    ConfirmDownloadPopupActionsComponent,
    ConfirmDownloadPopupTitleComponent,
    ReportFittingIssuesPopupComponent,
    ReportFittingIssuesPopupFormComponent,
    ReportFittingIssuesPopupTitleComponent,
    RequestStatusPopupComponent,
    RequestStatusPopupTitleComponent,
    RequestStatusPopupGridComponent,
    ToggleButtonComponent,
    DownloadDropdownComponent,
    DownloadInProgressPopupComponent
  ],
  exports: [
    ProductTileComponent,
    SearchBarComponent,
    ProductPopupComponent,
    BasePopupComponent,
    UserSettingsComponent,
    DownloadsPopupComponent,
    SignInPopupComponent,
    SignInPopupComponent,
    RouteFolderPopupComponent,
    GeneralPageHeaderComponent,
    DisclaimerPopupComponent,
    GuestPopupComponent,
    ImageFallbackDirective,
    CheckTruncationDirective,
    FileReplacementPopupComponent,
    HomeBreadcrumbComponent,
    SkeletonImageLoaderComponent,
    NavbarIconComponent,
    ToastComponent,
    ConfirmDownloadPopupComponent,
    ReportFittingIssuesPopupComponent,
    ReportFittingIssuesPopupFormComponent,
    ReportFittingIssuesPopupTitleComponent,
    RequestStatusPopupComponent,
    RequestStatusPopupTitleComponent,
    RequestStatusPopupGridComponent,
    ReportFittingIssuesPopupComponent,
    ToggleButtonComponent,
    DownloadDropdownComponent,
    DownloadInProgressPopupComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class Vendorweb3dSharedFeatureModule {}
