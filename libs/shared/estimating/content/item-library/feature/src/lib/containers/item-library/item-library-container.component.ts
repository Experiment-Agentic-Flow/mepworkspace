import { Component, computed, Signal, signal, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ContentListOptions,
  createContentListOptions,
  ImportOption,
} from '@hcworkspace/shared/content/list-management/model';
import { ImportItemsFacade, ImportItemsStatus } from '@hcworkspace/shared/estimating/content/item-library/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { FeatureFlags } from '../../../../../item-library-flags';
import { FEATURE_SCOPE_IDENTIFIER } from '../../../feature-scope';
import { ItemLibraryGridColumnDefinition } from '../../grid-config/item-library-grid-column-definition';
import { ItemLibraryToolbarOptions } from '../../models/item-library-toolbar-options';
import { featureScopeName } from '../../transloco.scope';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Component({
  selector: 'mep-item-library-container',
  templateUrl: './item-library-container.component.html',
  styleUrls: ['./item-library-container.component.scss'],
  providers: [ItemLibraryGridColumnDefinition],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ItemLibraryContainerComponent {
  contentListOptions: ContentListOptions;
  isImportItemsPopupVisible = false;
  importOptionSelected: ImportOption;
  activeToolbarItem: ItemLibraryToolbarOptions = ItemLibraryToolbarOptions.TrimbleLibrary;
  showBusy: Signal<boolean>;
  private readonly isUkLicense: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_UKLicense);
  private readonly isImportCsvFileEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_ImportCsvFile
  );

  constructor(
    private itemLibraryGridColumnDefinition: ItemLibraryGridColumnDefinition,
    private importItemsFacade: ImportItemsFacade,
    private featureFlagsApi: FeatureFlagsApi,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private authenticateApi: AuthenticateApi
  ) {
    this.contentListOptions = createContentListOptions({
      scope: FEATURE_SCOPE_IDENTIFIER,
      categories: [FEATURE_SCOPE_IDENTIFIER], //HON-26101 - Remove consumer requirement to specify the scope as a category
      isImportAccubidClassicEnabled: !this.isUkLicense(),
      isImportCsvFileEnabled: this.isImportCsvFileEnabled(),
      listItemOptions: {
        isCreateItemEnabled: signal(true),
        isAddItemEnabled: signal(false),
        columnOptions: this.isUkLicense()
          ? this.itemLibraryGridColumnDefinition.getUKColumns()
          : this.itemLibraryGridColumnDefinition.getNAColumns(),
        storageKey: `item-library-container-content-search-grid-user-state-${this.authenticateApi.userId()}`,
      },
    });

    this.showBusy = computed(() => {
      const importStatus = this.importItemsFacade.importStatus();
      return importStatus === ImportItemsStatus.confirmingImport || importStatus === ImportItemsStatus.importCancelling;
    });

    this.importItemsFacade.confirmImportFailed$.pipe(takeUntilDestroyed()).subscribe((_) => {
      this.toastService.error(
        this.translocoService.translate(`${featureScopeName}.importItems.confirmingImportFailed`)
      );
    });

    this.importItemsFacade.confirmImportSuccess$.pipe(takeUntilDestroyed()).subscribe((_) => {
      this.contentListOptions.refresh?.emit();
      this.toastService.success(this.translocoService.translate(`${featureScopeName}.importItems.importSuccess`));
    });
  }

  canDeactivate() {
    return this.contentListOptions.listItemOptions.canComponentDeactivate?.() ?? true;
  }

  openPopup(importOptionSelected: ImportOption) {
    this.isImportItemsPopupVisible = true;
    this.importOptionSelected = importOptionSelected;
  }

  onImportPopupHiding() {
    // This event fires whenever the dialog is hiding and does not include any context as to why that is happening e.g. import cancelled, popup closed, import clicked.
    // We should only cancel here when the popup was closed via the native close button i.e. no other action is already closing the popup
    if (this.isImportItemsPopupVisible) {
      this.isImportItemsPopupVisible = false;
      this.importItemsFacade.fileImportCancelled();
    }
  }

  onCancelImportClicked() {
    this.isImportItemsPopupVisible = false;
  }

  onImportClicked() {
    this.isImportItemsPopupVisible = false;
  }

  onActiveToolbarItemChange(toolbarItem: ItemLibraryToolbarOptions) {
    this.activeToolbarItem = toolbarItem;
  }

  get toolbarOptions() {
    return ItemLibraryToolbarOptions;
  }
}
