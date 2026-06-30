import { Component, computed, effect, inject, linkedSignal } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { SharedGraphicalTakeoffApi, SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';

/**
 * HCUI-specific content rendered inside the autocount review panel slot.
 *
 * Registers its `useTakeoffDesignation` state with `AutocountFacade` so that draw callbacks
 * defined in the parent component can read the current toggle value.
 */
@Component({
  selector: 'mep-autocount-designation-panel',
  templateUrl: './autocount-designation-panel.component.html',
  styleUrls: ['./autocount-designation-panel.component.scss'],
  standalone: false,
})
export class AutocountDesignationPanelComponent {
  private readonly schedulesApi = inject(SchedulesApi);
  private readonly sharedGraphicalTakeoffFeatures = inject(SharedGraphicalTakeoffFeatures);
  private readonly sharedGraphicalTakeoffApi = inject(SharedGraphicalTakeoffApi);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly autocountApi = inject(AutocountApi);
  private readonly autocountFacade = inject(AutocountFacade);

  readonly designationLinkAutocount = this.sharedGraphicalTakeoffFeatures.aiTakeoffDesignations;

  private readonly selectedSearch = this.autocountApi.selectedSearch;

  private readonly linkedDesignation = computed(() => {
    const search = this.selectedSearch();
    if (!search?.isAutoScheduleDetection) return undefined;
    const searchName = search.name;
    return this.schedulesApi
      .loadedSchedules()
      .filter((s) => s.listCategories?.includes('Estimating:Designations'))
      .flatMap((s) => s.designations)
      .find((d) => d.key === searchName);
  });

  readonly isLinkedItem = computed(() => !!this.linkedDesignation());
  readonly linkedItemKey = computed(() => this.linkedDesignation()?.key);
  readonly linkedItemDescription = computed(() => this.linkedDesignation()?.description);
  readonly linkedItemLoading = computed(() => this.designationLinkAutocount() && !this.schedulesApi.schedulesLoaded());
  readonly useTakeoffDesignation = linkedSignal(() => this.isLinkedItem());
  readonly autoTakeoffInProgress = computed(() => this.sharedGraphicalTakeoffApi.takeoffInProgress()?.presentation === 'none');

  constructor() {
    effect(() => {
      this.autocountFacade.useTakeoffDesignation.set(this.useTakeoffDesignation());
    });

    if (this.designationLinkAutocount() && !this.schedulesApi.schedulesLoaded()) {
      const estimateId = this.estimatesApi.selectedEstimateId();
      const listCategories = [['Estimating:Schedules'], ['Estimating:Designations']];
      this.schedulesApi.loadSchedules(estimateId, listCategories);
    }
  }
}
