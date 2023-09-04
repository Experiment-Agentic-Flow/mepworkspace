import { Component } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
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
  categories = [];

  ngOnInit(): void {}

  constructor(private favoriteListsFacade: FavoriteListsFacade, private stateService: StateService) {
    this.stateService.applicationSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((settings) => {
      this.availableIndustries = settings.selectedIndustries;
      settings.selectedIndustries.forEach((industry) => {
        this.categories.push({ id: industry, name: DiscriminatorIndustry[industry] });
      });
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
