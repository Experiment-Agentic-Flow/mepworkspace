import { Component, Input, Signal } from '@angular/core';
import { AngularSplitModule } from 'angular-split';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@ngneat/transloco';
import { cloneDeep } from 'lodash';
import { filter, take, takeUntil } from 'rxjs/operators';
import { AssembliesFacade  } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyCategory } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { ContentList, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { AssembliesGridComponent } from '../../components/assemblies/assemblies-grid.component';
import { featureScopeFactory } from '../../transloco.scope';
import { SharedContentListManagementFeatureModule } from '@hcworkspace/shared/content/list-management/feature';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { ContentListManagementApiService } from '@hcworkspace/shared/content/list-management/data-access';
import { Subject } from 'rxjs';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from 'libs/shared/estimating/custom-assemblies/custom-assemblies-flags';
import { DesignationsAutoCreateComponent } from '../designations-auto-create/designations-auto-create.component';
import { DxPopupModule } from 'devextreme-angular';
import { DropDownButtonItem } from '@hcworkspace/shared/user-interface/mep-toolbar';

@Component({
    selector: 'mep-assemblies',
    templateUrl: './assemblies.component.html',
    styleUrls: ['./assemblies.component.scss'],
    imports: [
        SharedContentListManagementFeatureModule,
        AssembliesGridComponent,
        AngularSplitModule,
        TranslocoDirective,
        DesignationsAutoCreateComponent,
        DxPopupModule,
    ],
    providers: [
        {
            provide: TRANSLOCO_SCOPE,
            useFactory: featureScopeFactory,
            multi: true,
        },
        { provide: ContentListManagementApi, useExisting: ContentListManagementApiService },
    ]
})
export class AssembliesComponent {
  assembliesDragAndDropGroup = 'AssembliesDragAndDropGroup';
  config: SplitterConfig;
  selectedCategories: string[];
  selectedList: ContentList;
  unsubscribe$ = new Subject<void>();
  selectedAssemblyId: string;
  categories = ['Estimating:Assemblies'];
  customAddActions: DropDownButtonItem[] = [];
  showDesignationsAutoCreate: boolean = false;

  @Input() assemblyCategory: string;

  readonly designationsAutoCreateEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_Designations_AutoCreate);

  constructor(
    private assembliesFacade: AssembliesFacade,
    private contentListManagementApi: ContentListManagementApi,
    private estimatesApi: EstimatesApi,
    private featureFlagsApi: FeatureFlagsApi
  ) {
      this.contentListManagementApi.showOrderedContent();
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

    if (this.designationsAutoCreateEnabled()){
      this.customAddActions = [
        {
          id: 'addListFromSchedules',
          text: 'Create designation list from schedules',       
        },
      ];
    }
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
    this.assembliesFacade.moveAssembly(e.event.itemData.id, undefined, undefined, e.destinationList.id);
  }

  onCustomAddActionClicked(event) {
    if (event.id === 'addListFromSchedules') {
      this.showDesignationsAutoCreate = true;
    }
  }

  closePopUp() {
    this.showDesignationsAutoCreate = false;
  }
}
