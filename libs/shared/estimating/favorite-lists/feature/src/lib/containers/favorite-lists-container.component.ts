import { Component } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { takeUntil } from 'rxjs/operators';
import { Observable, Subject } from 'rxjs';
import { FavoriteListsFacade } from '@hcworkspace/shared/estimating/favorite-lists/data-access';
import { StateService } from '../application-services/state.service';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';

@Component({
  selector: 'mep-favorite-lists-container',
  templateUrl: './favorite-lists-container.component.html',
  styleUrls: ['./favorite-lists-container.component.scss'],
})
export class FavoriteListsContainerComponent {
  private unsubscribe$ = new Subject<void>();
  availableIndustries: DiscriminatorIndustry[] = [];
  contentSearchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  private defaultCategory = 'Favorites';
  categories: string[];

  ngOnInit(): void {}

  constructor(private favoriteListsFacade: FavoriteListsFacade, private stateService: StateService) {
    this.stateService.applicationSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((settings) => {
      this.availableIndustries = settings.selectedIndustries;
    });
    this.favoriteListsFacade.activeIndustry$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeIndustry) => {
      this.categories = [this.defaultCategory, DiscriminatorIndustry[activeIndustry]];
      this.contentSearchProviderConfigs$ = this.stateService.getProviders(activeIndustry);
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
