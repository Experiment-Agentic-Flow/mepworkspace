import { AfterViewChecked, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyFolder, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { cloneDeep } from 'lodash';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { Subject } from 'rxjs';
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
export class AssembliesComponent implements OnInit, OnDestroy, AfterViewChecked {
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
        this.updateSelectedIndustry(selectedRootFolderId);
      });
  }

  ngAfterViewChecked() {
    // NOTE: this is used to fix error: "ExpressionChangedAfterItHasBeenCheckedError: Expression has changed after it was checked"
    // temporary workaround that will be removed by https://jira.trimble.tools/browse/HON-23280
    this.changeDetectionRef.detectChanges();
  }

  constructor(
    private stateService: StateService,
    private regionsIndustriesHelper: RegionsIndustriesHelper,
    private assembliesFacade: AssembliesFacade,
    private changeDetectionRef: ChangeDetectorRef
  ) {
    this.stateService.applicationSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((settings) => {
      const regionsIndustries = this.stateService.supportedRegionIndustries;
      this.availableIndustries = this.regionsIndustriesHelper.getOrderedSelectedSupportedIndustries(
        regionsIndustries,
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
