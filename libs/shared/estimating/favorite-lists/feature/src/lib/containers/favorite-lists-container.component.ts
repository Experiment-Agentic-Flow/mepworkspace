import { Component, Inject } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { FavoriteListsFacade } from '@hcworkspace/shared/estimating/favorite-lists/data-access';
import { RegionsIndustriesHelperConfig } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { StateService } from '../application-services/state.service';

@Component({
  selector: 'mep-favorite-lists-container',
  templateUrl: './favorite-lists-container.component.html',
  styleUrls: ['./favorite-lists-container.component.scss'],
})
export class FavoriteListsContainerComponent {
  availableIndustries: DiscriminatorIndustry[] = [];
  private unsubscribe$ = new Subject<void>();

  ngOnInit(): void {}

  constructor(
    private favoriteListsFacade: FavoriteListsFacade,
    private stateService: StateService,
    private regionsIndustriesHelper: RegionsIndustriesHelper,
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
  }

  industryTabChanged(selectedIndustry: DiscriminatorIndustry) {
    this.favoriteListsFacade.industrySelected(selectedIndustry);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.favoriteListsFacade.clearState();
  }
}
