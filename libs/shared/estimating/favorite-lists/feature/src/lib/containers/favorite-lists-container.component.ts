import { Component } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { Observable } from 'rxjs';
import { FavoriteListsFacade } from '@hcworkspace/shared/estimating/favorite-lists/data-access';
import { StateService } from '../application-services/state.service';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { combineLatest } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map, switchMap } from 'rxjs/operators';
import { ContentListOptions } from '@hcworkspace/shared/content/list-management/model';
import { FavoriteItemsGridColumnDefinition } from '../grid-config/favorite-list-items-grid-column-definition';

@Component({
  selector: 'mep-favorite-lists-container',
  templateUrl: './favorite-lists-container.component.html',
  styleUrls: ['./favorite-lists-container.component.scss'],
})
export class FavoriteListsContainerComponent {
  availableIndustries: DiscriminatorIndustry[] = [];
  contentSearchProviderConfigs: ContentSearchProviderConfig[];
  contentListOptions$: Observable<ContentListOptions>;
  selectedIndustry: DiscriminatorIndustry;

  private scope = 'Favorites';

  constructor(
    private favoriteListsFacade: FavoriteListsFacade,
    private stateService: StateService,
    private favoriteItemsGridColumnDefinition: FavoriteItemsGridColumnDefinition
  ) {
    combineLatest([this.stateService.hvacFeatureEnabled$, this.stateService.applicationSettings$])
      .pipe(takeUntilDestroyed())
      .subscribe(([hvacFeatureEnabled, settings]) => {
        this.availableIndustries = hvacFeatureEnabled
          ? settings.selectedIndustries
          : settings.selectedIndustries.filter((industry) => industry !== DiscriminatorIndustry.HVAC);
      });

    this.contentListOptions$ = this.favoriteListsFacade.activeIndustry$.pipe(
      takeUntilDestroyed(),
      switchMap((activeIndustry) => {
        return this.stateService.getSearchConfigs(DiscriminatorIndustry[activeIndustry]).pipe(
          map((searchConfigs) => {
            const options: ContentListOptions = {
              scope: this.scope,
              categories: [this.scope, DiscriminatorIndustry[activeIndustry]],
              addListItemOptions: {
                searchConfigs: searchConfigs,
              },
              columnOptions: this.favoriteItemsGridColumnDefinition.getColumns(),
            };
            return options;
          })
        );
      })
    );

    this.selectedIndustry = this.availableIndustries[0];
    this.favoriteListsFacade.industrySelected(this.selectedIndustry);
  }

  onIndustryTabChanged(selectedIndustry: DiscriminatorIndustry) {
    this.favoriteListsFacade.industrySelected(selectedIndustry);
  }

  ngOnDestroy(): void {
    this.favoriteListsFacade.clearState();
  }
}
