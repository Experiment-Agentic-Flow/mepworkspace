import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { map, takeUntil } from 'rxjs/operators';
import { ContentPanelBase } from '../content-panel-base.component';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { ResultsFilterFacade, SearchProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { IResultsFilterPanelComponent, ISearchFilterPanelComponent } from '@hcworkspace/shared/content-search/ui';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-content-search-results-filter-panel',
  templateUrl: './results-filter-panel.component.html',
  styleUrls: ['./results-filter-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultsFilterPanelComponent
  extends ContentPanelBase<IResultsFilterPanelComponent>
  implements OnInit, OnDestroy
{
  private readonly unsubscribe = new Subject<void>();

  constructor(
    private searchProviderFacade: SearchProviderFacade,
    private resultsFilterFacade: ResultsFilterFacade,
    componentCreatorService: ComponentCreatorService
  ) {
    super(componentCreatorService);
  }

  get contentComponentKey(): ContentPanelComponentKey {
    return ContentPanelComponentKey.resultsFilter;
  }

  ngOnInit() {
    this.searchProviderFacade.selectedSearchProvider$
      .pipe(
        takeUntil(this.unsubscribe),
        map((provider) => provider.id)
      )
      .subscribe((providerId) => {
        this.loadComponent(providerId);
      });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  bindComponentInputs = (component: IResultsFilterPanelComponent) => {
    this.resultsFilterFacade.isPanelOpen$.pipe(takeUntil(this.unsubscribe)).subscribe((isPanelOpen) => {
      component.isOpen = isPanelOpen;
    });
  };

  bindComponentOutputs = (component: IResultsFilterPanelComponent) => {
    component.close.subscribe(() => {
      this.resultsFilterFacade.closeResultsFilterPanel();
    });
  };

  componentBeforeInit() {}
}
