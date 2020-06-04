import { Component, ViewChild, AfterViewInit, OnInit, OnDestroy } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ContentPanelBase } from '../content-panel-base.component';
import { SearchResultsViewModel } from 'libs/shared/content-providers/src/lib/models/search-view.model';
import { ResultsGridComponent, ContentSearchResultsComponent, GridColumn } from '@hcworkspace/shared/content-search/ui';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { ContentSearchFacade, ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';

@Component({
  selector: 'mep-content-search-results-panel',
  templateUrl: './results-panel.component.html',
  styleUrls: ['./results-panel.component.scss']
})
export class ResultsPanelComponent extends ContentPanelBase<ContentSearchResultsComponent> implements OnInit, AfterViewInit, OnDestroy {
  private isAlive = true;

  @ViewChild(ResultsGridComponent, { static: false }) resultsComponent;

  constructor(
    private contentProviderFacade: ContentProviderFacade,
    private contentSearchFacade: ContentSearchFacade,
    componentCreatorService: ComponentCreatorService) {
    super(componentCreatorService);
  }

  get contentComponentKey(): import("../content-panel-component-keys").ContentPanelComponentKey {
    return ContentPanelComponentKey.searchResults;
  }

  ngOnInit() {
    //!!!TODO: This causes console error "No component factory found for [object Object]. Did you add it to @NgModule.entryComponents?"
    // this.contentProviderFacade.selectedContentProvider$.pipe(
    //   takeWhile(() => this.isAlive),
    //   map(provider => provider.id),
    // )
    //   .subscribe(providerId => {
    //     this.loadComponent(providerId);
    //   });
  }

  ngAfterViewInit(): void {
    //!!!TODO: Drop once columns read from provider...
    this.resultsComponent.gridColumns$ = this.getGridColumns();

    //!!!TODO: Drop once real data hooked-up...
    this.resultsComponent.searchResults$ = this.generateSampleResult();
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

  bindComponentInputs(component: ContentSearchResultsComponent) {
    //!!!TODO: Read columns from configuration
    const gridColumns = this.getGridColumns();
    component.init({ columnDefinitions: gridColumns });
    this.resultsComponent.gridColumns$ = of(gridColumns);

    this.resultsComponent.searchResults$ = this.contentSearchFacade.searchResults$;
  }

  bindComponentOutputs(component: ContentSearchResultsComponent) {
  }

  //!!!TODO: Drop once columns read from provider...
  getGridColumns(): GridColumn[] {
    return [
      {
        dataField: 'catalogueNumber',
        caption: 'Catalogue Number'
      },
      {
        dataField: 'description',
        caption: 'Description'
      },
      {
        dataField: 'size',
        caption: 'Size'
      },
      {
        dataField: 'finish',
        caption: 'Finish'
      },
      {
        dataField: 'price',
        caption: 'Price'
      },
      {
        dataField: 'per',
        caption: 'Per'
      }
    ];
  }

  //!!!TODO: Drop once real data hooked-up...
  generateSampleResult(): Observable<SearchResultsViewModel[]> {
    const results: SearchResultsViewModel[] = [
      { id: '1', catalogueNumber: 'CAT1', description: 'Desc 1', size: '10', finish: 'Steel', price: '100.00', per: 'Each' },
      { id: '2', catalogueNumber: 'CAT2', description: 'Desc 2', size: '20', finish: 'Steel', price: '200.00', per: 'Each' },
      { id: '3', catalogueNumber: 'CAT3', description: 'Desc 3', size: '30', finish: 'Steel', price: '300.00', per: 'Each' },
    ];
    return of(results);
  }
}
