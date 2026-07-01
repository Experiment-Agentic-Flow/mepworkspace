import { Component, computed, inject, linkedSignal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedGraphicalTakeoffApi, SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';
import { filter, skipWhile, take } from 'rxjs/operators';

/**
 * HCUI-specific content rendered inside the autocount review panel slot.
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
  private readonly assemblyFacade = inject(AssemblyFacade);
  private readonly takeoffInProgressChanges$ = toObservable(this.sharedGraphicalTakeoffApi.takeoffInProgress);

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

  setUseTakeoffDesignation(value: boolean) {
    this.useTakeoffDesignation.set(value);
  }

  onDrawAndClose(resultsToDraw: ResultsToDraw): void {
    if (this.useTakeoffDesignation()) {
      const designation = this.linkedDesignation();
      this.assemblyFacade.commitDesignationTakeoff(resultsToDraw, designation.id, designation.description);
      this.takeoffInProgressChanges$.pipe(
        skipWhile((tip) => tip?.presentation !== 'none'),
        filter((tip) => !tip || tip.presentation !== 'none'),
        take(1)
      ).subscribe(() => this.autocountFacade.closeContext());
    } else {
      this.autocountApi.drawAndSaveSearchResults(resultsToDraw);
      this.autocountFacade.closeContext();
    }
  }

  onDrawAndContinue(resultsToDraw: ResultsToDraw): void {
    if (this.useTakeoffDesignation()) {
      const designation = this.linkedDesignation();
      this.assemblyFacade.commitDesignationTakeoff(resultsToDraw, designation.id, designation.description);
    } else {
      this.autocountApi.drawAndSaveSearchResults(resultsToDraw);
    }
  }

  constructor() {
    if (this.designationLinkAutocount() && !this.schedulesApi.schedulesLoaded()) {
      const estimateId = this.estimatesApi.selectedEstimateId();
      const listCategories = [['Estimating:Schedules'], ['Estimating:Designations']];
      this.schedulesApi.loadSchedules(estimateId, listCategories);
    }
  }
}
