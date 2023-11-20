import { Component, OnDestroy } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyFolder, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { cloneDeep } from 'lodash';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { combineLatest } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SharedEstimatingUserInterfaceIndustryToolbarModule } from '@hcworkspace/shared/estimating/user-interface/industry-toolbar';
import { FolderTreeComponent } from '../../components/folder-tree/folder-tree.component';
import { AssembliesGridComponent } from '../../components/assemblies/assemblies-grid.component';
import { AngularSplitModule } from 'angular-split';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'mep-assemblies',
  templateUrl: './assemblies.component.html',
  styleUrls: ['./assemblies.component.scss'],
  standalone: true,
  imports: [
    FolderTreeComponent,
    AssembliesGridComponent,
    SharedEstimatingUserInterfaceIndustryToolbarModule,
    AngularSplitModule,
    TranslocoModule
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ]
})
export class AssembliesComponent {
  assembliesDragAndDropGroup = 'AssembliesDragAndDropGroup';
  config: SplitterConfig;

  availableIndustries: DiscriminatorIndustry[] = [];
  rootFolders: AssemblyFolder[];
  selectedIndustry: DiscriminatorIndustry;

  constructor(
    private stateService: StateService,
    private regionsIndustriesHelper: RegionsIndustriesHelper,
    private assembliesFacade: AssembliesFacade
  ) {

    combineLatest([this.stateService.applicationSettings$, this.assembliesFacade.rootFolders$, this.assembliesFacade.selectedRootFolderId$])
      .pipe(takeUntilDestroyed())
      .subscribe(([settings, rootFolders, selectedRootFolderId]) => {
        const regionsIndustries = this.stateService.supportedRegionIndustries;
        this.availableIndustries = this.regionsIndustriesHelper.getOrderedSelectedSupportedIndustries(
          regionsIndustries,
          settings.region,
          settings.selectedIndustries
        );

        this.rootFolders = rootFolders;

        this.setSelectedIndustry(rootFolders, selectedRootFolderId, this.availableIndustries);
    });

    this.assembliesFacade.splitterConfigurationForAssemblies$.pipe(take(1)).subscribe((config) => {
      this.config = cloneDeep(config);
    });
  }

  onDragEnd(e: { gutterNum: number; sizes: number[] }) {
    this.config.columns.forEach((column, index) => (column.size = e.sizes[index]));
    this.assembliesFacade.saveSplitterConfiguration(cloneDeep(this.config));
  }

  onIndustryTabClicked(selectedIndustry: DiscriminatorIndustry){
    this.setRootFolderId(selectedIndustry);
  }

  private setSelectedIndustry(rootFolders: AssemblyFolder[], selectedRootFolderId: string, availableIndustries: DiscriminatorIndustry[]) {
    const availableFolder = this.rootFolders.find(folder =>
      folder.id === selectedRootFolderId && this.availableIndustries.includes(folder.folderName as DiscriminatorIndustry)
    );
    if(!!availableFolder === false) {
      selectedRootFolderId = null;
    }

    if(selectedRootFolderId) {
      this.updateSelectedIndustry(selectedRootFolderId);
      this.selectedIndustry = rootFolders.find(rf => rf.id === selectedRootFolderId).folderName as DiscriminatorIndustry;
    } else {
      const defaultFolder = rootFolders.find(rf => rf.folderName as DiscriminatorIndustry === availableIndustries[0]);
      this.updateSelectedIndustry(defaultFolder.id);
      this.selectedIndustry = defaultFolder.folderName as DiscriminatorIndustry;  
    }
    this.setRootFolderId(this.selectedIndustry);
  }

  private updateSelectedIndustry(selectedRootFolderId: string) {
    if (selectedRootFolderId) {
      const selectedIndustry = this.rootFolders.find((item) => item.id === selectedRootFolderId).folderName as DiscriminatorIndustry;
      const isSelectedIndustryAvailable = this.availableIndustries.includes(selectedIndustry);
      if (isSelectedIndustryAvailable) {
        this.selectedIndustry = selectedIndustry;
      }
    }
  }

  private setRootFolderId(selectedIndustry: DiscriminatorIndustry) {
    const industryFolderId = this.rootFolders.find(
      (folder) => folder.folderName.toLowerCase() === selectedIndustry.toLowerCase()
    ).id;
    this.assembliesFacade.setRootFolderId(industryFolderId);
  }
}
