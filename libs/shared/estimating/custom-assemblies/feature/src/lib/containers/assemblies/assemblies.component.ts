import { ChangeDetectorRef, Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyFolder, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { cloneDeep } from 'lodash';
import { RegionsIndustriesHelper, RegionsIndustriesHelperConfig } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-assemblies',
  templateUrl: './assemblies.component.html',
  styleUrls: ['./assemblies.component.scss'],
})
export class AssembliesComponent implements OnInit, OnDestroy {
  assembliesDragAndDropGroup = 'AssembliesDragAndDropGroup';
  config: SplitterConfig;

  availableIndustries: DiscriminatorIndustry[] = [];
  private unsubscribe$ = new Subject<void>();
  rootFolders: AssemblyFolder[];
  selectedIndustry: DiscriminatorIndustry;

  ngOnInit(): void {
    this.assembliesFacade.selectedRootFolderId$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.assembliesFacade.rootFolders$))
      .subscribe(([selectedRootFolderId, rootFolders]) => {
        this.rootFolders = rootFolders;
        this.updateSelectedRootFolderId(selectedRootFolderId);
      });
  }

  ngAfterViewChecked() {
    this.changeDetectionRef.detectChanges();
  }

  constructor(
    private stateService: StateService,
    private regionsIndustriesHelper: RegionsIndustriesHelper,
    private assembliesFacade: AssembliesFacade,
    private changeDetectionRef: ChangeDetectorRef,
    @Inject(RegionsIndustriesHelperConfig) private regionsIndustriesHelperConfig: RegionsIndustriesHelperConfig
  ) {
    this.stateService.applicationSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((settings) => {
      const regionsIndustriesConfig = this.regionsIndustriesHelperConfig.regionsIndustriesConfig.regionsIndustries;
      this.availableIndustries = this.regionsIndustriesHelper.getOrderedSelectedSupportedIndustries(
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

  onIndustryTabClicked(selectedIndustry: DiscriminatorIndustry){
    this.setRootFolderId(selectedIndustry);
  }

  private updateSelectedRootFolderId(selectedRootFolderId: string) {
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
