import { Component, DestroyRef, Input, OnInit, computed, inject, linkedSignal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { filter, skipWhile, take } from 'rxjs/operators';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { SharedGraphicalTakeoffApi, SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';

/**
 * HCUI-specific content for the autocount designation slot in `mep-autocount-review-panel`.
 *
 * Usage — place this inside `mep-main-graphical-takeoff` wrapped in the designation template slot:
 *
 * ```html
 * <mep-main-graphical-takeoff ...>
 *   <ng-template mepAutocountPanelTemplate="designation">
 *     <mep-autocount-designation-panel />
 *   </ng-template>
 * </mep-main-graphical-takeoff>
 * ```
 */
@Component({
  selector: 'mep-autocount-designation-panel',
  templateUrl: './autocount-designation-panel.component.html',
  styleUrls: ['./autocount-designation-panel.component.scss'],
  standalone: false,
})
export class AutocountDesignationPanelComponent implements OnInit {
  private readonly assemblyFacade = inject(AssemblyFacade);
  private readonly schedulesApi = inject(SchedulesApi);
  private readonly sharedGraphicalTakeoffFeatures = inject(SharedGraphicalTakeoffFeatures);
  private readonly sharedGraphicalTakeoffApi = inject(SharedGraphicalTakeoffApi);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly autocountApi = inject(AutocountApi);

  /**
   * Observable emitted by `mep-autocount-review-panel` when Draw & Close is triggered.
   * Passed via `ngTemplateOutlet` context — see `designationPanelContext` on the review panel.
   */
  @Input() drawAndCloseTrigger$?: Observable<ResultsToDraw>;

  /** Callback provided by the review panel to close the panel after the commit sequence completes. */
  @Input() onClose?: () => void;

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
  readonly autoTakeoffInProgress = this.sharedGraphicalTakeoffApi.autoTakeoffInProgress;

  constructor() {
    if (this.designationLinkAutocount() && !this.schedulesApi.schedulesLoaded()) {
      const estimateId = this.estimatesApi.selectedEstimateId();
      const listCategories = [['Estimating:Schedules'], ['Estimating:Designations']];
      this.schedulesApi.loadSchedules(estimateId, listCategories);
    }
  }

  ngOnInit(): void {
    this.drawAndCloseTrigger$?.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((resultsToDraw) => {
      if (this.useTakeoffDesignation()) {
        const designation = this.linkedDesignation();   
            
        this.assemblyFacade.commitDesignationTakeoff(resultsToDraw, designation.id, designation.description);
        this.sharedGraphicalTakeoffApi.autoTakeoffInProgress$.pipe(
          skipWhile((inProgress) => !inProgress),
          filter((inProgress) => !inProgress),
          take(1)
        ).subscribe(() => this.onClose?.());
      } else {
        this.autocountApi.drawAndSaveSearchResults(resultsToDraw);
        this.onClose?.();
      }
    });
  }
}
