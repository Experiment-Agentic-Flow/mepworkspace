import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffWbsBuilderService } from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';

@Component({
  selector: 'mep-takeoff-change-work-breakdowns',
  imports: [
    WbsSelectComponent,
    DxPopupModule,
    TranslocoModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedDrawingsFeatureModule,
    ReactiveFormsModule,
  ],
  templateUrl: './takeoff-change-work-breakdowns.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './takeoff-change-work-breakdowns.component.scss',
})
export class TakeoffChangeWorkBreakdownsComponent {
  @ViewChild(WbsSelectComponent) wbsSelectComponent: WbsSelectComponent;
  readonly visible = input<boolean>(false);
  readonly isPopUpOpen = output<boolean>();
  readonly wbsUpdateSuccess = output<boolean>();

  private readonly estimateTakeoffFacade = inject(EstimateTakeoffFacade);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private readonly selectedItemsSignalService = inject(SelectedItemsSignalService);
  private readonly takeoffWbsService = inject(TakeoffWbsBuilderService);
  private readonly hcuiWbsApi = inject(HcuiWbsApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly estimateApi = inject(EstimatesApi);

  isBusy = false;
  isLineItemError = computed<boolean>(() => this.estimateTakeoffFacade.isLineItemError());

  private readonly wbsTreeList = computed<WorkBreakdownTree[]>(() => {
    return this.hcuiEstimatesApi.estimateWbsTreeList();
  });
  hasWbsChanges = signal(false);

  constructor() {
    effect(() => {
      if (this.visible()) {
        const selectedWbsTags = this.takeoffWbsService.getWbsTagsForLineItems(
          this.selectedItemsSignalService.getSelectedItems(),
          this.wbsTreeList()
        );
        this.hcuiWbsApi.setSelectedTags(selectedWbsTags);

        // Reset form dirty state when the popup is opened
        this.hasWbsChanges.set(false);

        setTimeout(() => {
          this.trackFormWbsChanges();
        }, 200);
      }
    });
    effect(() => {
      if (this.estimateTakeoffFacade.isWbsUpdatedSuccessfully() && this.visible()) {
        this.isBusy = false;
        this.wbsUpdateSuccess.emit(true);
        this.isPopUpOpen.emit(false);
      }
    });
  }
  private trackFormWbsChanges(): void {
    const wbsSelectionForm = this.wbsSelectComponent?.form();

    if (wbsSelectionForm) {
      wbsSelectionForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
        this.hasWbsChanges.set(wbsSelectionForm.dirty);
      });
    }
  }

  closePopUp() {
    this.isPopUpOpen.emit(false);
  }

  onSubmit(): void {
    this.isBusy = true;

    const selectedTags = this.hcuiWbsApi.selectedTags();
    const selectEstimateLineItems = this.selectedItemsSignalService.getSelectedItems();

    const wbsUpdateRequest = this.takeoffWbsService.setWbsDataForUpdate(
      this.estimateApi.selectedEstimateId(),
      selectEstimateLineItems,
      selectedTags
    );

    this.estimateTakeoffFacade.updateEstimateLineItemsWbs(wbsUpdateRequest);
  }
}
