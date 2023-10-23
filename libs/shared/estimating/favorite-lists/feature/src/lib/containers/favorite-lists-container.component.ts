import { Component } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { Observable, Subject } from 'rxjs';
import { FavoriteListsFacade } from '@hcworkspace/shared/estimating/favorite-lists/data-access';
import { StateService } from '../application-services/state.service';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { combineLatest } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs/operators';

@Component({
  selector: 'mep-favorite-lists-container',
  templateUrl: './favorite-lists-container.component.html',
  styleUrls: ['./favorite-lists-container.component.scss'],
})
export class FavoriteListsContainerComponent {
  availableIndustries: DiscriminatorIndustry[] = [];
  contentSearchProviderConfigs: ContentSearchProviderConfig[];

  private defaultCategory = 'Favorites';
  categories: string[];

  ngOnInit(): void {}

  constructor(private favoriteListsFacade: FavoriteListsFacade, private stateService: StateService) {
    combineLatest([this.stateService.hvacFeatureEnabled$, this.stateService.applicationSettings$])
      .pipe(takeUntilDestroyed())
      .subscribe(([hvacFeatureEnabled, settings]) => {
        this.availableIndustries = hvacFeatureEnabled
          ? settings.selectedIndustries
          : settings.selectedIndustries.filter((industry) => industry !== DiscriminatorIndustry.HVAC);
      });

    combineLatest([favoriteListsFacade.activeIndustry$]);

    this.favoriteListsFacade.activeIndustry$
      .pipe(
        takeUntilDestroyed(),
        switchMap((activeIndustry) => {
          this.categories = [this.defaultCategory, DiscriminatorIndustry[activeIndustry]];
          return this.stateService.getProviders(activeIndustry);
        })
      )
      .subscribe((contentSearchProviderConfigs) => {
        this.contentSearchProviderConfigs = contentSearchProviderConfigs;
      });
  }

  industryTabChanged(selectedIndustry: DiscriminatorIndustry) {
    this.favoriteListsFacade.industrySelected(selectedIndustry);
  }

  ngOnDestroy(): void {
    this.favoriteListsFacade.clearState();
  }
}
