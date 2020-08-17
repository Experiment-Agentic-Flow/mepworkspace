import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { of, EMPTY } from 'rxjs';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { ContentProviderFacade, ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { FilterPanelComponent } from './filter-panel.component';
import { ISearchFilterPanelComponent } from '@hcworkspace/shared/content-search/ui';

describe('FilterPanelComponent', () => {
  let component: FilterPanelComponent;
  let fixture: ComponentFixture<FilterPanelComponent>;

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
      loadFilterCategories() { },
      filterCategories$: of([])
    };

    TestBed.configureTestingModule({
      declarations: [FilterPanelComponent, ContentHostDirective],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: ContentProviderFacade, useFactory: () => contentproviderFacadeStub },
        { provide: ContentSearchFacade, useFactory: () => contentSearchFacadeStub }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FilterPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load the filter panel component for the currently selected provider', () => {
    const contentProviderService = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
    contentProviderService.selectedContentProvider$ = of(<any>{ id: '1' });
    const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
    componentCreatorService.loadComponent = jasmine.createSpy('loadComponent').and.returnValue(of(<any>{}));

    component.ngOnInit();

    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(
      jasmine.any(ContentHostDirective),
      '1',
      'searchFilter'
    );
  });

  describe('Filter Panel Component Inputs', () => {
    it('should set search results', () => {
      const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.filterCategories$ = of(<any>[{ id: '1' }]);

      const mockComponent = {
        filterCategories: []
      } as ISearchFilterPanelComponent;

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      expect(mockComponent.filterCategories).toEqual(<any>[{ id: '1' }]);
    });
  });

  describe('Filter Panel Component Outputs', () => {
  });
});
