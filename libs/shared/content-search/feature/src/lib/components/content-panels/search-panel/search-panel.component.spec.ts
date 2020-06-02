import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchPanelComponent } from './search-panel.component';
import { ContentHostDirective } from '../content-host.directive';
import { of } from 'rxjs';
import { ComponentFactoryResolver, ComponentRef } from '@angular/core';
import { ComponentRegistrationService } from '../../../services/component-registration.service';
import { SearchBarComponent, ContentSearchBarComponent } from '@hcworkspace/shared/content-search/ui';
import { ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { ContentPanelComponentKey } from '../content-panel-component-keys';

describe('SearchPanelComponent', () => {
  let component: SearchPanelComponent;
  let fixture: ComponentFixture<SearchPanelComponent>;

  beforeEach(async(() => {
    const componentRegistrationServiceStub = <any>{
      getRegisteredComponent() { }
    }

    const contentproviderFacadeStub = <any>{
      get selectedContentProvider$() {
        return of(undefined)
      }
    }

    const componentFactoryResolverStub = <any>{
      resolveComponentFactory() { }
    }

    TestBed.configureTestingModule({
      declarations: [SearchPanelComponent, ContentHostDirective],
      providers: [
        { provide: ComponentRegistrationService, useFactory: () => componentRegistrationServiceStub },
        { provide: ContentProviderFacade, useFactory: () => contentproviderFacadeStub },
        { provide: ComponentFactoryResolver, useFactory: () => componentFactoryResolverStub }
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
    expect(component.contentHost).toBeDefined();
   
  });

  it('should define a key for the component that will be injected into the panel', () => {
    expect(component.contentComponentKey).toBe(ContentPanelComponentKey.searchBar);
  });

  it('should check loadComponent', () => {
    let contentProviderService = TestBed.get(ContentProviderFacade);
    let componentRegistrationService = TestBed.get(ComponentRegistrationService);
    let componentFactoryResolver = TestBed.get(ComponentFactoryResolver);

    spyOnProperty(contentProviderService, 'selectedCatalog$', 'get').and.returnValue(of({ id: '1' }));
    spyOn(componentRegistrationService, 'getRegisteredComponent').withArgs('1', ContentPanelComponentKey.searchBar).and.returnValue(SearchBarComponent);
    let resolveComponentFactorySpy = spyOn(componentFactoryResolver, 'resolveComponentFactory')
    let clearSpy = spyOn(component.contentHost.viewContainerRef, 'clear');
    spyOn(component.contentHost.viewContainerRef, 'createComponent').and.returnValue({ instance: { searchTermChange: of('test') } as ContentSearchBarComponent } as ComponentRef<ContentSearchBarComponent>)
    let consoleSpy = spyOn(console, 'log');

    component.ngOnInit();

    expect(resolveComponentFactorySpy).toHaveBeenCalled();
    expect(clearSpy).toHaveBeenCalled();

    //Temporary: we need to remove in future
    expect(consoleSpy).toHaveBeenCalledWith('test');
  })

  it('should report that the search term was updated', () => {
    
  });

});
