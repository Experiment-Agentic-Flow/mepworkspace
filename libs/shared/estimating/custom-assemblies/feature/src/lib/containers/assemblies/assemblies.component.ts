import { Component, Input } from '@angular/core';
import { AngularSplitModule } from 'angular-split';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@ngneat/transloco';
import { cloneDeep } from 'lodash';
import { filter, take, takeUntil } from 'rxjs/operators';
import { AssembliesFacade  } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyCategory } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { ContentList, ReplaceAssemblyRequest, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { AssembliesGridComponent } from '../../components/assemblies/assemblies-grid.component';
import { featureScopeFactory } from '../../transloco.scope';
import { SharedContentListManagementFeatureModule } from '@hcworkspace/shared/content/list-management/feature';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { ContentListManagementApiService } from '@hcworkspace/shared/content/list-management/data-access';
import { Subject } from 'rxjs';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../custom-assemblies-flags';

@Component({
  selector: 'mep-assemblies',
  templateUrl: './assemblies.component.html',
  styleUrls: ['./assemblies.component.scss'],
  standalone: true,
  imports: [
    SharedContentListManagementFeatureModule,
    AssembliesGridComponent,
    AngularSplitModule,
    TranslocoDirective
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    { provide: ContentListManagementApi, useExisting: ContentListManagementApiService },
  ],
})
export class AssembliesComponent {
  assembliesDragAndDropGroup = 'AssembliesDragAndDropGroup';
  config: SplitterConfig;
  selectedCategories: string[];
  selectedList: ContentList;
  unsubscribe$ = new Subject<void>();
  selectedAssemblyId: string;
  categories = ['Estimating:Assemblies'];

  @Input() assemblyCategory: string;

  constructor(
    private assembliesFacade: AssembliesFacade,
    private featureFlagsApi: FeatureFlagsApi,
    private contentListManagementApi: ContentListManagementApi,
    private estimatesApi: EstimatesApi,
  ) {
    if (this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_DEV_UserDefinedOrder)()){
      this.contentListManagementApi.showOrderedContent();
    }
    this.assembliesFacade.splitterConfigurationForAssemblies$.pipe(take(1)).subscribe((config) => {
      this.config = cloneDeep(config);

      this.assembliesFacade.selectedAssembly$
        .pipe(
          takeUntil(this.unsubscribe$),
          filter((selectedAssembly) => Boolean(selectedAssembly))
        )
        .subscribe((selectedAssembly) => (this.selectedAssemblyId = selectedAssembly.id));

      this.contentListManagementApi.selectedList$.subscribe((list) => {
        this.assembliesFacade.selectedListChanged(list);
        this.selectedList = list;
      });
    });
  }

  ngOnInit() {
    this.categories = this.assemblyCategory === AssemblyCategory.Designation ? ['Estimating:Designations_' + this.estimatesApi.selectedEstimateId()] : ['Estimating:Assemblies'];
  }

  onDragEnd(e: { gutterNum: number; sizes: number[] }) {
    this.config.columns.forEach((column, index) => (column.size = e.sizes[index]));
    this.assembliesFacade.saveSplitterConfiguration(cloneDeep(this.config));
  }

  onDropElementToList(e) {
    //Moving the assembly to the same folder
    if (!Boolean(e.destinationList) || e.destinationList.id === this.selectedList?.id) {
      e.cancel = true;
      return;
    }
    const moveRequest: ReplaceAssemblyRequest = {
      description: e.event.itemData.description,
      listId: e.destinationList.id,
    };
    this.assembliesFacade.moveAssembly(e.event.itemData.id, moveRequest);
  }
}
