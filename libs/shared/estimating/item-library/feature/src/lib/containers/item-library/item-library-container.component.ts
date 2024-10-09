import { Component, Signal, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ContentListOptions, createContentListOptions } from '@hcworkspace/shared/content/list-management/model';
import {
  ImportItemsFacade,
  ImportItemsStatus,
  TrimbleContentExplorerFacade,
} from '@hcworkspace/shared/estimating/item-library/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, forkJoin } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import { FeatureFlags } from '../../../../../flags';
import { FEATURE_SCOPE_IDENTIFIER } from '../../../feature-scope';
import { StateService } from '../../application-services/state.service';
import { ItemLibraryGridColumnDefinition } from '../../grid-config/item-library-grid-column-definition';
import { ItemLibraryToolbarOptions } from '../../models/item-library-toolbar-options';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-item-library-container',
  templateUrl: './item-library-container.component.html',
  styleUrls: ['./item-library-container.component.scss'],
  providers: [ItemLibraryGridColumnDefinition],
})
export class ItemLibraryContainerComponent {
  contentListOptions: ContentListOptions;
  isImportItemsPopupVisible = false;
  activeToolbarItem: ItemLibraryToolbarOptions;
  showBusy: Signal<boolean>;

  constructor(
    private stateService: StateService,
    private itemLibraryGridColumnDefinition: ItemLibraryGridColumnDefinition,
    private importItemsFacade: ImportItemsFacade,
    private featureFlagsApi: FeatureFlagsApi,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private trimbleContentExplorerFacade: TrimbleContentExplorerFacade
  ) {
    forkJoin([
      this.featureFlagsApi.getFeatureFlagStatus(FeatureFlags.TruEst_DEV_MultipleLaborColumns).pipe(take(1)),
      this.featureFlagsApi.getFeatureFlagStatus(FeatureFlags.TruEst_DEV_AdditionalPricingColumns).pipe(take(1)),
      this.featureFlagsApi.getFeatureFlagStatus(FeatureFlags.TruEst_UKLicense).pipe(take(1)),
      this.stateService.featureMigrateLegacyItems$.pipe(take(1)),
    ]).subscribe(([featureMultiLaborColumns, featureAdditionalPricingColumns, isUkLicense, featureMigrateLegacyItems]) => {
      this.contentListOptions = createContentListOptions({
        scope: FEATURE_SCOPE_IDENTIFIER,
        categories: [FEATURE_SCOPE_IDENTIFIER], //HON-26101 - Remove consumer requirement to specify the scope as a category
        isImportEnabled: featureMigrateLegacyItems,
        listItemOptions: {
          isCreateItemEnabled: signal(true),
          isAddItemEnabled: signal(false),
          columnOptions: this.itemLibraryGridColumnDefinition.getColumns(
            featureMultiLaborColumns,
            featureAdditionalPricingColumns,
            isUkLicense
          ),
        },
      });
    });

    combineLatest([this.trimbleContentExplorerFacade.listId$, this.stateService.featureTopazUserPricing$])
      .pipe(take(1))
      .subscribe(([listId, featureTopazUserPricing]) => {
        this.activeToolbarItem =
          featureTopazUserPricing && !!listId
            ? ItemLibraryToolbarOptions.TrimbleLibrary
            : ItemLibraryToolbarOptions.CustomLibrary;
      });

    this.showBusy = toSignal(
      this.importItemsFacade.importStatus$.pipe(
        map((status) => status === ImportItemsStatus.confirmingImport || status === ImportItemsStatus.importCancelling)
      )
    );

    this.importItemsFacade.confirmImportFailed$.pipe(takeUntilDestroyed()).subscribe((_) => {
      this.toastService.error(
        this.translocoService.translate(`${featureScopeName}.importItems.confirmingImportFailed`)
      );
    });

    this.importItemsFacade.importStatus$
      .pipe(
        takeUntilDestroyed(),
        filter((status) => status == ImportItemsStatus.importSuccess)
      )
      .subscribe((_) => {
        this.contentListOptions.refresh?.emit();
        this.toastService.success(this.translocoService.translate(`${featureScopeName}.importItems.importSuccess`));
      });
  }

  canDeactivate() {
    return this.contentListOptions.listItemOptions.canComponentDeactivate?.() ?? true;
  }

  openPopup() {
    this.isImportItemsPopupVisible = true;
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
