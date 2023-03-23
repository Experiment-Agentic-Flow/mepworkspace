import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyFolder, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { cloneDeep } from 'lodash';
import { AssembliesHelper } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssembliesFeatureConfig } from '../../config/assemblies-feature.config';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-assemblies',
  templateUrl: './assemblies.component.html',
  styleUrls: ['./assemblies.component.scss'],
})
export class AssembliesComponent implements OnInit, OnDestroy {
  assembliesDragAndDropGroup = 'AssembliesDragAndDropGroup';
  config: SplitterConfig;

  selectedIndustries: DiscriminatorIndustry[] = [];
  private unsubscribe$ = new Subject<void>();

  ngOnInit(): void {
    this.assembliesFacade.selectedRootFolderId$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.assembliesFacade.rootFolders$))
      .subscribe(([selectedRootFolderId, rootFolders]) => {
        this.updateSelectedRootFolderId(selectedRootFolderId, rootFolders);
      });
  }

  constructor(
    private stateService: StateService,
    private assembliesHelper: AssembliesHelper,
    private assembliesFacade: AssembliesFacade,
    @Inject(AssembliesFeatureConfig) private assembliesFeatureConfig: AssembliesFeatureConfig
  ) {
    this.stateService.applicationSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((settings) => {
      const regionsIndustriesConfig = this.assembliesFeatureConfig.regionsIndustriesConfig.regionsIndustries;
      this.selectedIndustries = this.assembliesHelper.getOrderedRegionIndustries(
        regionsIndustriesConfig,
        settings.region,
        settings.selectedIndustries
      );
    });

    this.assembliesFacade.splitterConfigurationForAssemblies$.pipe(take(1)).subscribe((config) => {
      this.config = cloneDeep(config);
    });
  }


  onDragEnd(e: { gutterNum: number; sizes: number[] }) {
    this.config.columns.forEach((column, index) => (column.size = e.sizes[index]));
    this.assembliesFacade.saveSplitterConfiguration(cloneDeep(this.config));
  }

  private updateSelectedRootFolderId(selectedRootFolderId: string, rootFolders: AssemblyFolder[]) {
    const firstPreferredIndustry = this.selectedIndustries[0];
   if (selectedRootFolderId) {
     const selectedIndustry = rootFolders.find((item) => item.id === selectedRootFolderId).folderName;
     const firstPreferredRootFolderId = rootFolders.find((item) => item.folderName === firstPreferredIndustry).id;
     const isSelectedIndustryAvailable = this.selectedIndustries.includes(selectedIndustry as DiscriminatorIndustry);
     if (!isSelectedIndustryAvailable) {
       this.assembliesFacade.setRootFolderId(firstPreferredRootFolderId);
     }
   }
 }
 
 ngOnDestroy(): void {
   this.unsubscribe$.next();
 }
}
