import { Component } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { map, takeUntil } from 'rxjs/operators';
import { Subject, combineLatest } from 'rxjs';
import { FavoriteListsFacade } from '@hcworkspace/shared/estimating/favorite-lists/data-access';
import { StateService } from '../application-services/state.service';

@Component({
  selector: 'mep-favorite-lists-container',
  templateUrl: './favorite-lists-container.component.html',
  styleUrls: ['./favorite-lists-container.component.scss'],
})
export class FavoriteListsContainerComponent {
  private unsubscribe$ = new Subject<void>();
  availableIndustries: DiscriminatorIndustry[] = [];
  private defaultCategory = 'Favorites';
  categories: string[];

  ngOnInit(): void {}

  constructor(private favoriteListsFacade: FavoriteListsFacade, private stateService: StateService) {
    combineLatest([
      this.stateService.hvacFeatureEnabled$,
      this.stateService.applicationSettings$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([hvacFeatureEnabled, settings]) => {
        this.availableIndustries = hvacFeatureEnabled
        ? settings.selectedIndustries
        : settings.selectedIndustries.filter((industry) => industry !== DiscriminatorIndustry.HVAC);
      })
    ).subscribe();

    this.favoriteListsFacade.activeIndustry$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeIndustry) => {
      this.categories = [this.defaultCategory, DiscriminatorIndustry[activeIndustry]];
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
