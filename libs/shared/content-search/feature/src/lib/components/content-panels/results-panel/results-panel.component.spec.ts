import { async, TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { ResultsPanelComponent } from './results-panel.component';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentProviderFacade, ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { Directive, Input } from '@angular/core';
import { By } from '@angular/platform-browser';

describe('ResultsPanelComponent', () => {

  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }

  beforeEach(async(() => {
    const componentCreatorServiceStub = <any>{
      loadComponent() {
        return EMPTY;
      }
    };

    const contentproviderFacadeStub = <any>{
      selectedContentProvider$: EMPTY
    };

    const contentSearchFacadeStub = <any>{
      updateSearchTerm() { },
      isSearching$: of(false)
    };

    TestBed.configureTestingModule({
      declarations: [
        ResultsPanelComponent,
        ContentHostDirective,
        BusyStubDirective
      ],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: ContentProviderFacade, useFactory: () => contentproviderFacadeStub },
        { provide: ContentSearchFacade, useFactory: () => contentSearchFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ResultsPanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should load the search results component for the currently selected provider', () => {
    const fixture = TestBed.createComponent(ResultsPanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
    contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1' });

    const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
    componentCreatorService.loadComponent = jasmine.createSpy('loadComponent').and.returnValue(EMPTY);

    component.ngOnInit();

    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(
      jasmine.any(ContentHostDirective),
      '1',
      'searchResults'
    );
  });

  it('should display a busy spinner whilst searching', () => {
    const fixture = TestBed.createComponent(ResultsPanelComponent);
    const component = fixture.componentInstance;
    component.ngOnInit();

    const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.isSearching$ = of(true);
    fixture.detectChanges();

    const busy = fixture.debugElement.query(By.directive(BusyStubDirective)).injector.get(BusyStubDirective);

    expect(busy.mepBusy).toBeTruthy();
  });

  it('should not display a busy spinner whilst not searching', () => {
    const fixture = TestBed.createComponent(ResultsPanelComponent);
    const component = fixture.componentInstance;
    component.ngOnInit();

    const busy = fixture.debugElement.query(By.directive(BusyStubDirective)).injector.get(BusyStubDirective);

    expect(busy.mepBusy).toBeFalsy();
  });

  describe('Results Component Inputs', () => {

    it('should provide the search results', () => {
      const fixture = TestBed.createComponent(ResultsPanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
  
      const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1' });

      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.searchResults$ = of([]);

      const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
      const componentInstanceStub = <any>{ searchResults: undefined };
      componentCreatorService.loadComponent = jasmine
        .createSpy('loadComponent')
        .and.returnValue(of(componentInstanceStub));

      component.ngOnInit();

      expect(componentInstanceStub.searchResults).toBeDefined();
      expect(componentInstanceStub.searchResults).toEqual([]);
    });
  });
});
