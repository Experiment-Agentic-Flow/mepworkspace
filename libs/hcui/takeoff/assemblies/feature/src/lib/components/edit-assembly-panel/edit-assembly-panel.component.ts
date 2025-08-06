import {
  Component,
  effect,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  Signal,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffWbsBuilderService } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Subject } from 'rxjs';
import { FeatureFlags } from '../../../../../assemblies-flags';
import { AssemblyTakeoffDetailComponent } from '../assembly-takeoff-detail/assembly-takeoff-detail.component';

@Component({
  selector: 'mep-edit-assembly-panel',
  templateUrl: './edit-assembly-panel.component.html',
  styleUrls: ['./edit-assembly-panel.component.scss'],
  providers: [AssemblyFacade],
  standalone: false,
})
export class EditAssemblyPanelComponent implements OnChanges, OnDestroy {
  @ViewChild(AssemblyTakeoffDetailComponent) detailComponent: AssemblyTakeoffDetailComponent;
  isDestroyed$ = new Subject<void>();
  currency: Signal<string>;
  selectedWbsKeys: string[];

  @Input() title: string;
  @Input() editItem: EstimateLineItem;

  isAssemblyItemSearchVisible = false;
  editAssemblyPanelStorageKey = 'edit-assembly-panel';
  wbsNodes: WbsNode[];

  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private readonly selectedItemsSignalService = inject(SelectedItemsSignalService);
  private readonly takeoffWbsService = inject(TakeoffWbsBuilderService);
  private readonly hcuiWbsApi = inject(HcuiWbsApi);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);

  readonly isTruEst_DEV_ImproveWBS_TakeoffPanel: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_ImproveWBS_TakeoffPanel
  );

  constructor(
    private estimatesApi: EstimatesApi,
    private assemblyFacade: AssemblyFacade
  ) {
    this.currency = this.estimatesApi.currency;

    effect(() => {
      const selectedWbsTags = this.takeoffWbsService.getWbsTagsForLineItems(
        this.selectedItemsSignalService.getSelectedItems(),
        this.hcuiEstimatesApi.estimateWbsTreeList()
      );
      this.hcuiWbsApi.setSelectedTags(selectedWbsTags);
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.editItem) this.selectWbsKeys();
  }

  selectWbsKeys() {
    if (this.editItem.wbsMetadata) {
      this.selectedWbsKeys = [
        this.editItem.wbsMetadata['workBreakdown1']?.nodeId,
        this.editItem.wbsMetadata['workBreakdown2']?.nodeId,
        this.editItem.wbsMetadata['workBreakdown3']?.nodeId,
        this.editItem.wbsMetadata['workBreakdown4']?.nodeId,
      ].filter((id) => !!id);
    }
  }

  onTakeoffCommitted() {
    this.assemblyFacade.takeoffEdited(this.editItem.drawingId);
  }

  onAddAssemblyItemClicked() {
    this.isAssemblyItemSearchVisible = true;
  }

  onAssemblyItemSearchClosed() {
    this.isAssemblyItemSearchVisible = false;
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }

  ngAfterViewInit() {
    // When an assembly is loaded for editing, we want to force the user to make a change before we allow saving even though the form is valid.
    // The below is a temporary workaround to resolve this by setting an artifical error after the data has been loaded into state.
    // It should be removed as part of HON-26268: Rework Editing Assembly Requiring Changes Before Save
    setTimeout(() => {
      this.detailComponent.takeoffForm.setErrors({ nochanges: true });
    }, 100);
  }
}
