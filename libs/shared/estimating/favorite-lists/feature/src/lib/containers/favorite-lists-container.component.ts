import { Component } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { FavoriteListsFacade } from '@hcworkspace/shared/estimating/favorite-lists/data-access';
import { StateService } from '../application-services/state.service';
import { Category } from '@hcworkspace/shared/content/list-management/data-access';

@Component({
  selector: 'mep-favorite-lists-container',
  templateUrl: './favorite-lists-container.component.html',
  styleUrls: ['./favorite-lists-container.component.scss'],
})
export class FavoriteListsContainerComponent {
  private unsubscribe$ = new Subject<void>();
  availableIndustries: DiscriminatorIndustry[] = [];
  private defaultCategories: Category[] = [{'id':'FavoritesIdentifier', 'name':'Favorites'}];
  categories: Category[];

  ngOnInit(): void {}

  constructor(private favoriteListsFacade: FavoriteListsFacade, private stateService: StateService) {
    this.stateService.applicationSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((settings) => {
      this.availableIndustries = settings.selectedIndustries;
    });
    this.favoriteListsFacade.activeIndustry$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeIndustry) => {
      this.categories = [...this.defaultCategories, { id: activeIndustry + 'Identifier', name: DiscriminatorIndustry[activeIndustry] }];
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
