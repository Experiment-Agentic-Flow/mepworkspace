import { waitForAsync, TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { ResultFilterFacade, SearchProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ResultFilterPanelComponent } from './result-filter-panel.component';
import { IResultFilterPanelComponent } from '@hcworkspace/shared/content-search/ui';
import { MockDirective, MockService } from 'ng-mocks';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { EventEmitter } from '@angular/core';
import { By } from '@angular/platform-browser';

describe('ResultFilterPanelComponent', () => {
  let resultFilterComponentMock: IResultFilterPanelComponent;

  beforeEach(waitForAsync(() => {
    resultFilterComponentMock = {
      filterCategories: [],
      close: new EventEmitter<void>(),
    };

    const componentCreatorServiceStub = MockService(ComponentCreatorService, {
      loadComponent() {
        return EMPTY;
      },
    });

    const searchProviderFacadeStub = MockService(SearchProviderFacade, {
      selectedSearchProvider$: EMPTY,
    });

    const resultFilterFacadeStub = MockService(ResultFilterFacade, {
      isPanelOpen$: EMPTY,
      isResultFiltersLoading$: EMPTY,
      toggleResultFilterPanelOpen(isOpen) {},
      loadResultFilters() {},
    });

    TestBed.configureTestingModule({
      declarations: [ResultFilterPanelComponent, ContentHostDirective, MockDirective(SpinnerDirective)],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacadeStub },
        { provide: ResultFilterFacade, useFactory: () => resultFilterFacadeStub },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(ResultFilterPanelComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should load the result filter panel component for the currently selected provider', () => {
    const searchProviderService = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
    searchProviderService.selectedSearchProvider$ = of(<any>{ id: '1' });

    const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
    componentCreatorService.loadComponent = jasmine
      .createSpy('loadComponent')
      .and.returnValue(of(resultFilterComponentMock));

    // Act
    const fixture = TestBed.createComponent(ResultFilterPanelComponent);
    fixture.detectChanges();

    // Assert
    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(
      jasmine.any(ContentHostDirective),
      '1',
      'resultFilter'
    );
  });

  it('should load the result filters', () => {
    const searchProviderService = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
    searchProviderService.selectedSearchProvider$ = of(<any>{ id: '1' });

    const resultFilterFacade = TestBed.inject(ResultFilterFacade);
    spyOn(resultFilterFacade, 'loadResultFilters');

    const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
    componentCreatorService.loadComponent = jasmine
      .createSpy('loadComponent')
      .and.returnValue(of(resultFilterComponentMock));

    // Act
    const fixture = TestBed.createComponent(ResultFilterPanelComponent);
    fixture.detectChanges();

    // Assert
    expect(resultFilterFacade.loadResultFilters).toHaveBeenCalled();
  });

  describe('Busy spinner', () => {
    [true, false].forEach((isBusy) => {
      it(`should show busy spinner when load result filter is ${isBusy}`, () => {
        const searchProviderService = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        searchProviderService.selectedSearchProvider$ = of(<any>{ id: '1' });

        const resultFilterFacade = TestBed.inject(ResultFilterFacade);
        resultFilterFacade.isResultFiltersLoading$ = of(isBusy);

        const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
        componentCreatorService.loadComponent = jasmine
          .createSpy('loadComponent')
          .and.returnValue(of(resultFilterComponentMock));

        // Act
        const fixture = TestBed.createComponent(ResultFilterPanelComponent);
        fixture.detectChanges();
        const busySpinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

        // Assert
        expect(busySpinner.mepSpinner).toEqual(isBusy);
      });
    });
  });

  describe('Result Filter Panel Component Inputs', () => {
    it('should show the filter categories', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultFilterComponentMock);

      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      const expected = [{ filterTitle: 'Item Type', filterItems: ['cable'] }];
      resultFilterFacade.filterCategories$ = of(expected);

      const fixture = TestBed.createComponent(ResultFilterPanelComponent);
      fixture.detectChanges();

      expect(resultFilterComponentMock.filterCategories).toEqual(expected);
    });
  });

  describe('Result Filter Panel Component Outputs', () => {
    it('should close result filter panel when component emit close action', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      spyOn(resultFilterFacade, 'toggleResultFilterPanelOpen');
      resultFilterFacade.filterCategories$ = of([]);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultFilterComponentMock);

      const fixture = TestBed.createComponent(ResultFilterPanelComponent);
      fixture.detectChanges();

      // Act
      resultFilterComponentMock.close.emit();

      // Assert
      expect(resultFilterFacade.toggleResultFilterPanelOpen).toHaveBeenCalledWith(false);
    });
  });
});
