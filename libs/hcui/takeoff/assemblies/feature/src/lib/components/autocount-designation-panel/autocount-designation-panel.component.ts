import { Component, DestroyRef, OnInit, computed, inject, linkedSignal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, skipWhile, take } from 'rxjs/operators';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { SharedGraphicalTakeoffApi, SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';

/**
 * HCUI-specific content rendered inside the autocount review panel slot.
 *
 * Usage — declare as a sibling of `mep-main-graphical-takeoff` and register the template
 * reference via `AutocountFacade.registerReviewPanelTemplate()` in `ngAfterViewInit`:
 *
 * ```html
 * <mep-main-graphical-takeoff ...></mep-main-graphical-takeoff>
 *
 * <ng-template #reviewPanelTemplate>
 *   <mep-autocount-designation-panel />
 * </ng-template>
 * ```
 *
 * ```typescript
 * @ViewChild('reviewPanelTemplate') private readonly reviewPanelTemplate: TemplateRef<any>;
 *
 * ngAfterViewInit(): void {
 *   this.autocountFacade.registerReviewPanelTemplate(this.reviewPanelTemplate);
 * }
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
  readonly autoTakeoffInProgress = this.sharedGraphicalTakeoffApi.autoTakeoffInProgress;

  constructor() {
    if (this.designationLinkAutocount() && !this.schedulesApi.schedulesLoaded()) {
      const estimateId = this.estimatesApi.selectedEstimateId();
      const listCategories = [['Estimating:Schedules'], ['Estimating:Designations']];
      this.schedulesApi.loadSchedules(estimateId, listCategories);
    }
  }

  ngOnInit(): void {
    this.autocountFacade.drawAndCloseRequested$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((resultsToDraw) => {
      if (this.useTakeoffDesignation()) {
        const designation = this.linkedDesignation();   
            
        this.assemblyFacade.commitDesignationTakeoff(resultsToDraw, designation.id, designation.description);
        this.sharedGraphicalTakeoffApi.autoTakeoffInProgress$.pipe(
          skipWhile((inProgress) => !inProgress),
          filter((inProgress) => !inProgress),
          take(1)
        ).subscribe(() => this.autocountFacade.closeContext());
      } else {
        this.autocountApi.drawAndSaveSearchResults(resultsToDraw);
        this.autocountFacade.closeContext();
      }
    });
  }
}
