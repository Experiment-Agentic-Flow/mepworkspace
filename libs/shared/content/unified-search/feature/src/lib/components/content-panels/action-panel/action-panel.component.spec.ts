import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  ResultFilterCategory,
  ResultFilterFacade,
  SearchFacade,
  SearchProviderFacade,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxTemplateDirective, DxTooltipComponent } from 'devextreme-angular';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ActionPanelComponent } from './action-panel.component';
import { Component, provideZoneChangeDetection } from '@angular/core';
import { fi } from 'date-fns/locale';
import { ActionsOptions } from './action-panel.options';

describe('ActionPanelComponent', () => {
  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();

    const searchFacadeStub = MockService(SearchFacade, {
      selectedSearchResults$: EMPTY,
      searchResults$: EMPTY,
      searchTerm$: EMPTY,
    });

    const searchProviderFacadeStub = MockService(SearchProviderFacade, {
      selectedSearchProvider$: EMPTY,
    });

    const resultFilterFacadeStub = MockService(ResultFilterFacade, {
      isPanelOpen$: EMPTY,
      selectedFilterCategories$: EMPTY,
      closeResultFilterPanel: () => {},
      openResultFilterPanel: () => {}
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      declarations: [ActionPanelComponent, MockComponent(DxTooltipComponent), MockDirective(DxTemplateDirective)],
      providers: [
        { provide: SearchFacade, useValue: searchFacadeStub },
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacadeStub },
        { provide: ResultFilterFacade, useFactory: () => resultFilterFacadeStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(ActionPanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Add Selected Item', () => {
    it('should display the action when a single search results item is selected', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of(<any>[{}]);
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#buttonAddItem'));

      expect(addSelectedButton).not.toBeNull();
    });

    it('should display the action when configured to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = {
        addSearchItem: {
          text: undefined,
          isVisible: true,
          isTooltipVisible: false,
          tooltipEnabledText: '',
          tooltipDisabledText: '',
        },
        createNewItem: { isVisible: false },
        resultsFilterIcon: { isVisible: true },
      };

      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#buttonAddItem'));

      expect(addSelectedButton).toBeTruthy();
    });

    it('should NOT display the action when configured not to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = {
        addSearchItem: {
          text: undefined,
          isVisible: false,
          isTooltipVisible: false,
          tooltipEnabledText: '',
          tooltipDisabledText: '',
        },
        createNewItem: { isVisible: false },
        resultsFilterIcon: { isVisible: true },
      };

      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#buttonAddItem'));

      expect(addSelectedButton).toBeFalsy();
    });

    it('should disable the action when no search result is selected', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = EMPTY;
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#buttonAddItem'));

      expect(addSelectedButton).not.toBeNull();
      expect(addSelectedButton.properties.disabled).toBeTruthy();
    });

    it('should display default action text', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of(<any>[{}]);

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = {
        addSearchItem: {
          text: undefined,
          isVisible: true,
          isTooltipVisible: false,
          tooltipEnabledText: '',
          tooltipDisabledText: '',
        },
        createNewItem: { isVisible: false },
        resultsFilterIcon: { isVisible: true },
      };

      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#buttonAddItem'));

      expect(addSelectedButton.nativeElement.textContent.trim()).toBeTruthy();
    });

    it('should display customized action text', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of(<any>[{}]);

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = {
        addSearchItem: {
          text: 'custom-action-text',
          isVisible: true,
          isTooltipVisible: false,
          tooltipEnabledText: '',
          tooltipDisabledText: '',
        },
        createNewItem: { isVisible: false },
        resultsFilterIcon: { isVisible: true },
      };
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#buttonAddItem'));

      expect(addSelectedButton.nativeElement.textContent.trim()).toEqual('custom-action-text');
    });

    it('should emit the addItem event', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of(<any>[{}]);
      const fixture = TestBed.createComponent(ActionPanelComponent);
      const subject = fixture.componentInstance;
      fixture.componentInstance.options = {
        addSearchItem: {
          text: undefined,
          isVisible: true,
          isTooltipVisible: false,
          tooltipEnabledText: '',
          tooltipDisabledText: '',
        },
        createNewItem: { isVisible: false },
        resultsFilterIcon: { isVisible: true },
      };

      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#buttonAddItem')).nativeElement;

      jest.spyOn(subject.addItem, 'emit');

      addSelectedButton.click();

      expect(subject.addItem.emit).toHaveBeenCalled();
    });
  });

  describe('Create new item', () => {
    it('should display the action when configured to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      const subject = fixture.componentInstance;
      fixture.componentInstance.options = {
        addSearchItem: {
          text: undefined,
          isVisible: true,
          isTooltipVisible: false,
          tooltipEnabledText: '',
          tooltipDisabledText: '',
        },
        createNewItem: { isVisible: true },
        resultsFilterIcon: { isVisible: true },
      };

      fixture.detectChanges();

      const createNewItemButton = fixture.debugElement.query(By.css('#buttonCreateNewItem'));

      expect(createNewItemButton).toBeTruthy();
    });

    it('should NOT display the action when configured not to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = {
        addSearchItem: {
          text: undefined,
          isVisible: true,
          isTooltipVisible: false,
          tooltipEnabledText: '',
          tooltipDisabledText: '',
        },
        createNewItem: { isVisible: false },
        resultsFilterIcon: { isVisible: true },
      };

      fixture.detectChanges();

      const createNewItemButton = fixture.debugElement.query(By.css('#buttonCreateNewItem'));

      expect(createNewItemButton).toBeFalsy();
    });

    it('should emit the createItem event', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      const subject = fixture.componentInstance;
      fixture.componentInstance.options = {
        addSearchItem: {
          text: undefined,
          isVisible: true,
          isTooltipVisible: false,
          tooltipEnabledText: '',
          tooltipDisabledText: '',
        },
        createNewItem: { isVisible: true },
        resultsFilterIcon: { isVisible: true },
      };

      fixture.detectChanges();

      const createNewItemButton = fixture.debugElement.query(By.css('#buttonCreateNewItem')).nativeElement;

      jest.spyOn(subject.createItem, 'emit');

      createNewItemButton.click();

      expect(subject.createItem.emit).toHaveBeenCalled();
    });
  });

  describe('Result Filter Icon', () => {
    it('should show result filter icon', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.searchResults$ = of([{ id: '1' }]);
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { resultsFilteringSupported: true } });

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const filterIcon = fixture.debugElement.query(By.css('#filterSearch'));
      expect(filterIcon).not.toBeNull();
    });

    it('should not show result filter icon when result filter is not supported', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.searchResults$ = of([{ id: '1' }]);
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { resultsFilteringSupported: false } });

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const filterIcon = fixture.debugElement.query(By.css('#filterSearch'));
      expect(filterIcon).toBeNull();
    });

    it('should not show result filter icon when search results are not available', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.searchResults$ = of([]);
      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      resultFilterFacade.selectedFilterCategories$ = of(undefined);
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { resultsFilteringSupported: true } });

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const filterIcon = fixture.debugElement.query(By.css('#filterSearch'));
      expect(filterIcon).toBeNull();
    });

    it('should show result filter icon when result filters are applied', () => {
      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      resultFilterFacade.selectedFilterCategories$ = of([{ filterKey: '1' }] as ResultFilterCategory[]);

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const filterIcon = fixture.debugElement.query(By.css('#filterSearch'));
      expect(filterIcon).not.toBeNull();
    });

    it('should not show the result filter icon when resultsFilterIcon.isVisible is set to false', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.searchResults$ = of([{ id: '1' }]);
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { resultsFilteringSupported: true } });

      const configuredOptions = new ActionsOptions();
      configuredOptions.resultsFilterIcon.isVisible = false;
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = configuredOptions;
      fixture.detectChanges();

      const filterIcon = fixture.debugElement.query(By.css('#filterSearch'));
      expect(filterIcon).toBeNull();
    });

    it('should highlight result filter icon if result filters are applied', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.searchResults$ = of([{ id: '1' }]);
      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      resultFilterFacade.selectedFilterCategories$ = of([{ filterKey: '1' }] as ResultFilterCategory[]);
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { resultsFilteringSupported: true } });

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const filterIcon = fixture.debugElement.query(By.css('#filterSearch')).nativeElement as HTMLButtonElement;
      expect(filterIcon.classList).toContain('result-filter-applied');
    });

    it('should highlight result filter icon if result filter panel is open', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.searchResults$ = of([{ id: '1' }]);
      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      resultFilterFacade.isPanelOpen$ = of(true);
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { resultsFilteringSupported: true } });

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const filterIcon = fixture.debugElement.query(By.css('#filterSearch')).nativeElement as HTMLButtonElement;
      expect(filterIcon.classList).toContain('filter-panel-open');
    });

    it('should open result filter panel when result filter icon is clicked', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.searchResults$ = of([{ id: '1' }]);
      searchFacade.searchTerm$ = of('searchTerm');
      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      jest.spyOn(resultFilterFacade, 'openResultFilterPanel');
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { resultsFilteringSupported: true } });

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();
      const filterIcon = fixture.debugElement.query(By.css('#filterSearch')).nativeElement as HTMLButtonElement;
      filterIcon.click();

      expect(resultFilterFacade.openResultFilterPanel).toHaveBeenCalled();
    });

    it('should toggle filter icon tooltip visibility when mouse entering to filter container', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { resultsFilteringSupported: true } });

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();
      const filterContainer = fixture.debugElement.query(By.css('#filterSearchContainer'))
        .nativeElement as HTMLDivElement;
      filterContainer.dispatchEvent(new Event('mouseenter'));

      expect(fixture.componentInstance.isFilterTooltipVisible).toBeTruthy();
    });

    it('should toggle filter icon tooltip visibility when mouse leaving from filter container', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { resultsFilteringSupported: true } });

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();
      fixture.componentInstance.isFilterTooltipVisible = true;
      const filterContainer = fixture.debugElement.query(By.css('#filterSearchContainer'))
        .nativeElement as HTMLDivElement;
      filterContainer.dispatchEvent(new Event('mouseleave'));

      expect(fixture.componentInstance.isFilterTooltipVisible).toBeFalsy();
    });
  });

  describe('Create Selected Filter Categories Count ', () => {
    it('should display the selected filter categories count when configured to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      const subject = fixture.componentInstance;
      fixture.componentInstance.showSelectedSearchResultsCount = true;

      fixture.detectChanges();

      const createSelecteCategoriesCount = fixture.debugElement.query(By.css('#showSelectedSearchResultsCount'));

      expect(createSelecteCategoriesCount).toBeTruthy();
    });

    it('should not display the selected filter categories count when configured not to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);

      fixture.componentInstance.showSelectedSearchResultsCount = false;

      fixture.detectChanges();

      const createSelecteCategoriesCount = fixture.debugElement.query(By.css('#showSelectedSearchResultsCount'));

      expect(createSelecteCategoriesCount).toBeFalsy();
    });

    it('should handle onFilterIconClick', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      const component = fixture.componentInstance;
      fixture.componentInstance.isResultFilteringActive = true;
      fixture.detectChanges();
      component.onFilterIconClick();

      fixture.detectChanges();

      fixture.componentInstance.isResultFilteringActive = false;
      component.onFilterIconClick();

      expect(component.isFilterTooltipVisible).toBeFalsy()
    });
  });
});
