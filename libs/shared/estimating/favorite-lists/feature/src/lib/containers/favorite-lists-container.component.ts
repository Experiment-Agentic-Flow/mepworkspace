import { Component, Inject } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { AssembliesHelper } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssembliesFeatureConfig, StateService } from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { FavoriteListsFacade } from '@hcworkspace/shared/estimating/favorite-lists/data-access';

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
    this.favoriteListsFacade.activeIndustry$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeIndustry) => {
      this.selectedIndustry = activeIndustry as DiscriminatorIndustry;
      const isSelectedIndustryAvailable = this.selectedIndustries.includes(this.selectedIndustry);
      if (!isSelectedIndustryAvailable) {
        const firstPreferredIndustry = this.selectedIndustries[0];
        this.industryTabChanged(firstPreferredIndustry);
      }
    });
  }

  constructor(
    private favoriteListsFacade: FavoriteListsFacade,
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
    this.favoriteListsFacade.setActiveIndustry(selectedIndustry);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
