import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { takeWhile, map, withLatestFrom } from 'rxjs/operators';
import { ContentPanelBase } from '../content-panel-base.component';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { ContentProviderFacade, ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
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
    private contentProviderFacade: ContentProviderFacade,
    private contentSearchFacade: ContentSearchFacade,
    componentCreatorService: ComponentCreatorService
  ) {
    super(componentCreatorService);
  }

  get contentComponentKey(): ContentPanelComponentKey {
    return ContentPanelComponentKey.searchBreadcrumb;
  }

  ngOnInit() {
    this.contentProviderFacade.selectedContentProvider$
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
    this.contentSearchFacade.selectedFilterCategories$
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
        withLatestFrom(this.contentSearchFacade.selectedFilterCategories$)
      )
      .subscribe(([index, selectedFilterCategories]) => {
        const selectedFilterCategoryIds = selectedFilterCategories.map(c => c.id);
        const prunedIds = selectedFilterCategoryIds.slice(0, index + 1);

        this.contentSearchFacade.updateSelectedFilters(prunedIds);
      });
  }
}
