import { Component, Inject } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { AssembliesHelper } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssembliesFeatureConfig, StateService } from '@hcworkspace/shared/estimating/custom-assemblies/feature';

@Component({
  selector: 'mep-favorite-lists-container',
  templateUrl: './favorite-lists-container.component.html',
  styleUrls: ['./favorite-lists-container.component.scss'],
})
export class FavoriteListsContainerComponent {
  selectedIndustries: DiscriminatorIndustry[] = [];
  private unsubscribe$ = new Subject<void>();
  selectedIndustry: DiscriminatorIndustry | undefined;

  ngOnInit(): void {
    /*if (selectedRootFolderId) {
      this.selectedIndustry = this.rootFolders.find((item) => item.id === selectedRootFolderId).folderName as DiscriminatorIndustry;
      const isSelectedIndustryAvailable = this.selectedIndustries.includes(this.selectedIndustry);
      if (!isSelectedIndustryAvailable) {
        const firstPreferredIndustry = this.selectedIndustries[0];
        this.industryTabChanged(firstPreferredIndustry);
      }
    }*/
  }

  constructor(
    private stateService: StateService,
    private assembliesHelper: AssembliesHelper,
    @Inject(AssembliesFeatureConfig) private assembliesFeatureConfig: AssembliesFeatureConfig
  ) {
    this.stateService.applicationSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((settings) => {
      const regionsIndustriesConfig = this.assembliesFeatureConfig.regionsIndustriesConfig.regionsIndustries;
      this.selectedIndustries = this.assembliesHelper.getOrderedSelectedSupportedIndustries(
        regionsIndustriesConfig,
        settings.region,
        settings.selectedIndustries
      );
    });
  }

  industryTabChanged(selectedIndustry: DiscriminatorIndustry) {
    //TODO: to be implemented
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
