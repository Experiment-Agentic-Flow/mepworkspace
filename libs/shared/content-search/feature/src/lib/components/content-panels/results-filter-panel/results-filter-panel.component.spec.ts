import { waitForAsync, TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { ResultsFilterFacade, SearchProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ResultsFilterPanelComponent } from './results-filter-panel.component';
import { IResultsFilterPanelComponent } from '@hcworkspace/shared/content-search/ui';
import { MockDirective, MockService } from 'ng-mocks';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { EventEmitter } from '@angular/core';

describe('ResultsFilterPanelComponent', () => {
  let resultsFilterComponentMock: IResultsFilterPanelComponent;

  beforeEach(waitForAsync(() => {
    resultsFilterComponentMock = {
      isOpen: false,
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

    const resultsFilterFacadeStub = MockService(ResultsFilterFacade, {
      isPanelOpen$: EMPTY,
      closeResultsFilterPanel: () => {},
    });

    TestBed.configureTestingModule({
      declarations: [ResultsFilterPanelComponent, ContentHostDirective, MockDirective(SpinnerDirective)],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacadeStub },
        { provide: ResultsFilterFacade, useFactory: () => resultsFilterFacadeStub },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(ResultsFilterPanelComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should load the results filter panel component for the currently selected provider', () => {
    const searchProviderService = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
    searchProviderService.selectedSearchProvider$ = of(<any>{ id: '1' });

    const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
    componentCreatorService.loadComponent = jasmine
      .createSpy('loadComponent')
      .and.returnValue(of(resultsFilterComponentMock));

    // Act
    const fixture = TestBed.createComponent(ResultsFilterPanelComponent);
    fixture.detectChanges();

    // Assert
    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(
      jasmine.any(ContentHostDirective),
      '1',
      'resultsFilter'
    );
  });

  describe('Results Filter Panel Component Inputs', () => {
    it('should set results filter panel as open', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1' });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsFilterComponentMock);

      const resultsFilterFacade = TestBed.inject(ResultsFilterFacade);
      resultsFilterFacade.isPanelOpen$ = of(true);

      // Act
      const fixture = TestBed.createComponent(ResultsFilterPanelComponent);
      fixture.detectChanges();

      // Assert
      expect(resultsFilterComponentMock.isOpen).toBeTruthy();
    });
  });

  describe('Results Filter Panel Component Outputs', () => {
    it('should close results filter panel when component emit close action', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsFilterComponentMock);

      const resultsFilterFacade = TestBed.inject(ResultsFilterFacade);
      spyOn(resultsFilterFacade, 'closeResultsFilterPanel');

      const fixture = TestBed.createComponent(ResultsFilterPanelComponent);
      fixture.detectChanges();

      // Act
      resultsFilterComponentMock.close.emit();

      // Assert
      expect(resultsFilterFacade.closeResultsFilterPanel).toHaveBeenCalled();
    });
  });
});
