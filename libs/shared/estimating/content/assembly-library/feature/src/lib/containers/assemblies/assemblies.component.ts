import { Component, Inject, Input, Signal } from '@angular/core';
import { AngularSplitModule } from 'angular-split';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { cloneDeep } from 'lodash';
import { filter, take, takeUntil } from 'rxjs/operators';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { SplitterConfig } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { AssembliesGridComponent } from '../../components/assemblies/assemblies-grid.component';
import { featureScopeFactory, featureScopeName } from '../../transloco.scope';
import { SharedContentListManagementFeatureModule } from '@hcworkspace/shared/content/list-management/feature';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { ContentListManagementApiService } from '@hcworkspace/shared/content/list-management/data-access';
import { Subject } from 'rxjs';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../custom-assemblies-flags';
import { DxPopupModule } from 'devextreme-angular';
import { DropDownButtonItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AiScheduleReaderComponent } from '@hcworkspace/shared/estimating/schedules/feature';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';

@Component({
  selector: 'mep-assemblies',
  templateUrl: './assemblies.component.html',
  styleUrls: ['./assemblies.component.scss'],
  imports: [
    SharedContentListManagementFeatureModule,
    AssembliesGridComponent,
    AngularSplitModule,
    AiScheduleReaderComponent,
    DxPopupModule,
    TranslocoDirective,
  ],
  providers: [
    { provide: ContentListManagementApi, useExisting: ContentListManagementApiService },
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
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
  estimateId: string | null;
  customAddActions: DropDownButtonItem[] = [];
  showDesignationsAutoCreate: boolean = false;
  translationScope: ProviderScope | undefined;
  showInProgressSpinner: boolean = false;
  scheduleReaderTile: string = '';
  scheduleReaderDescription: string = '';
  processButtonText: string = '';


  @Input() assemblyCategory: string;

  readonly designationsAutoCreateEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_Designations_AutoCreate
  );

  constructor(
    private assembliesFacade: AssembliesFacade,
    private contentListManagementApi: ContentListManagementApi,
    private estimatesApi: EstimatesApi,
    private featureFlagsApi: FeatureFlagsApi,
    private translocoService: TranslocoService,
    private schedulesApi: SchedulesApi,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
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

    this.translationScope = scopes.find((x) => x.scope === featureScopeName);

    schedulesApi.createAiDesignationsSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.showInProgressSpinner = false;
      this.closePopUp();
    });
  }

  ngOnInit() {
    if (this.assemblyCategory === AssemblyCategory.Designation && this.designationsAutoCreateEnabled()) {
      this.translocoService
        .selectTranslate('designationsAutoCreate.createDesignationsFromSchedules', {}, this.translationScope)
        .pipe(take(1))
        .subscribe((translatedText) => {
          this.customAddActions = [
            {
              id: 'addListFromSchedules',
              text: translatedText,
              imageSrc: 'assets/shared/images/ai-outline.svg',
            },
          ];
        });

      this.translocoService
        .selectTranslate('designationsAutoCreate.createDesignationsFromListTitle', {}, this.translationScope)
        .pipe(take(1))
        .subscribe((translatedText) => {
         this.scheduleReaderTile = translatedText;
        });
      
       this.translocoService
        .selectTranslate('designationsAutoCreate.createDesignationsFromListDescription', {}, this.translationScope)
        .pipe(take(1))
        .subscribe((translatedText) => {
         this.scheduleReaderDescription = translatedText;
        }); 

      this.translocoService
        .selectTranslate('designationsAutoCreate.processSchedulesButton', {}, this.translationScope)
        .pipe(take(1))
        .subscribe((translatedText) => {
          this.processButtonText = translatedText;
      }); 


      
    }
    this.estimateId =
      this.assemblyCategory === AssemblyCategory.Designation ? this.estimatesApi.selectedEstimateId() : null;

    this.categories =
      this.assemblyCategory === AssemblyCategory.Designation ? ['Estimating:Designations'] : ['Estimating:Assemblies'];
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

  onProcessDesignations(currentSchedule) {
    this.showInProgressSpinner = true;
    const listCategories = 'Estimating:Designations';
    const contentList = {
      description: currentSchedule?.name,
      parentId: null,
      entityId: this.estimatesApi.selectedEstimateId(),
    } as ContentList;
    this.schedulesApi.createAiDesignationsAndContentList(
      this.estimatesApi.selectedEstimateId(),
      currentSchedule?.designations,
      contentList,
      listCategories,
      currentSchedule?.drawingId
    );
  }

  onCancelButtonClicked() {
    this.closePopUp();
  }
}
