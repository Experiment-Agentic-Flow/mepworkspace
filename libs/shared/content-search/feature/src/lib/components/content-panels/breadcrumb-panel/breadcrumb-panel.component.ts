import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { takeWhile, map, withLatestFrom } from 'rxjs/operators';
import { ContentPanelBase } from '../content-panel-base.component';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { SearchProviderFacade, SearchFilterFacade } from '@hcworkspace/shared/content-search/data-access';
import { IBreadcrumbPanelComponent } from '@hcworkspace/shared/content-search/ui';

@Component({
  selector: 'mep-content-search-breadcrumb-panel',
  templateUrl: './breadcrumb-panel.component.html',
  styleUrls: ['./breadcrumb-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BreadcrumbPanelComponent extends ContentPanelBase<IBreadcrumbPanelComponent> implements OnInit, OnDestroy {
  private isAlive = true;

  constructor(
    private searchProviderFacade: SearchProviderFacade,
    private searchFilterFacade: SearchFilterFacade,
    componentCreatorService: ComponentCreatorService
  ) {
    super(componentCreatorService);
  }

  get contentComponentKey(): ContentPanelComponentKey {
    return ContentPanelComponentKey.searchBreadcrumb;
  }

  ngOnInit() {
    this.searchProviderFacade.selectedSearchProvider$
      .pipe(
        takeWhile(() => this.isAlive),
        map(provider => provider.id)
      )
      .subscribe(providerId => {
        this.loadComponent(providerId);
      });
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

  bindComponentInputs = (component: IBreadcrumbPanelComponent) => {
    this.searchFilterFacade.selectedFilterCategories$
      .pipe(
        takeWhile(() => this.isAlive),
        map(selectedFilterCategories => selectedFilterCategories.map(filter => ({ name: filter?.filterHeading })))
      )
      .subscribe(breadcrumbs => {
        component.breadcrumbList = breadcrumbs;
      });
  };

  bindComponentOutputs(component: IBreadcrumbPanelComponent) {
    component.itemSelected
      .pipe(
        takeWhile(() => this.isAlive),
        withLatestFrom(this.searchFilterFacade.selectedFilterCategories$)
      )
      .subscribe(([index, selectedFilterCategories]) => {
        const selectedFilterCategoryIds = selectedFilterCategories.map(c => c.id);
        const prunedIds = selectedFilterCategoryIds.slice(0, index + 1);

        this.searchFilterFacade.updateSelectedFilterCategories(prunedIds);
      });
  }
}
