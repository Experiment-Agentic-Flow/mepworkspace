import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchPanelComponent } from './search-panel.component';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { of, EMPTY } from 'rxjs';
import { ComponentFactoryResolver, ComponentRef } from '@angular/core';
import { ComponentRegistrationService } from '../../../services/component-registration.service';
import { SearchBarComponent, ContentSearchBarComponent } from '@hcworkspace/shared/content-search/ui';
import { ContentProviderFacade, ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { ComponentCreatorService } from '../../../services/component-creator.service';

describe('SearchPanelComponent', () => {
  let component: SearchPanelComponent;
  let fixture: ComponentFixture<SearchPanelComponent>;

  beforeEach(async(() => {
    const componentCreatorServiceStub = <any>{
      loadComponent() { return EMPTY; }
    }

    const contentproviderFacadeStub = <any>{
      selectedContentProvider$: EMPTY
    }

    const contentSearchFacadeStub = <any>{
      updateSearchTerm() { }
    }

    TestBed.configureTestingModule({
      declarations: [SearchPanelComponent, ContentHostDirective],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: ContentProviderFacade, useFactory: () => contentproviderFacadeStub },
        { provide: ContentSearchFacade, useFactory: () => contentSearchFacadeStub },
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load the search bar component for the currently selected provider', () => {
    let contentProviderService = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
    contentProviderService.selectedContentProvider$ = of(<any>{ id: '1' })
    let componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
    componentCreatorService.loadComponent = jasmine.createSpy('loadComponent').and.returnValue(EMPTY);

    component.ngOnInit();

    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(jasmine.any(ContentHostDirective), '1', 'searchBar');
  });

  it('should report updates to the search term', () => {
    const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
    contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1' })
    const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
    const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.updateSearchTerm = jasmine.createSpy('updateSearchTerm');

    componentCreatorService.loadComponent = jasmine.createSpy('loadComponent').and.returnValue(of(<any>{ searchTermChange: of('search-term') }))

    component.ngOnInit();

    expect(contentSearchFacade.updateSearchTerm).toHaveBeenCalledWith('search-term');

  });
});
