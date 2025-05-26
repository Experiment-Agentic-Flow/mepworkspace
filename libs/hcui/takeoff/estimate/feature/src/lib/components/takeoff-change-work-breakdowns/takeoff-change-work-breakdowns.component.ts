import { Component, computed, effect, EventEmitter, inject, input, Output } from '@angular/core';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffWbsBuilderService } from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';

@Component({
  selector: 'mep-takeoff-change-work-breakdowns',
  standalone: true,
  imports: [
    WbsSelectComponent,
    DxPopupModule,
    TranslocoModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedDrawingsFeatureModule,
  ],
  templateUrl: './takeoff-change-work-breakdowns.component.html',
  styleUrl: './takeoff-change-work-breakdowns.component.scss',
})
export class TakeoffChangeWorkBreakdownsComponent {
  readonly visible = input<boolean>(false);
  @Output() isPopUpOpen = new EventEmitter<boolean>();

  private readonly estimateTakeoffFacade = inject(EstimateTakeoffFacade);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private readonly selectedItemsSignalService = inject(SelectedItemsSignalService);
  private readonly takeoffWbsService = inject(TakeoffWbsBuilderService);
  private readonly hcuiWbsApi = inject(HcuiWbsApi);

  isBusy = false;
  isLineItemError = computed<boolean>(() => this.estimateTakeoffFacade.isLineItemError());

  private readonly wbsTreeList = computed<WorkBreakdownTree[]>(() => {
    return this.hcuiEstimatesApi.estimateWbsTreeList();
  });

  constructor() {
    effect(
      () => {
        if (this.visible()) {
          const selectedWbsTags = this.takeoffWbsService.getWbsTagsForLineItems(
            this.selectedItemsSignalService.getSelectedItems(),
            this.wbsTreeList()
          );
          this.hcuiWbsApi.setSelectedTags(selectedWbsTags);
        }
      },
      { allowSignalWrites: true }
    );
  }

  closePopUp() {
    this.isPopUpOpen.emit(false);
  }

  onSubmit(): void {
    this.isPopUpOpen.emit(false);
  }
}
