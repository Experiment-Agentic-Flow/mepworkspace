import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchPanelComponent } from './search-panel.component';
import { ContentHostDirective } from '../content-host.directive';
import { ContentComponentKey, ContentSearchBarComponent } from '../../../models/content-search-component';
import { of } from 'rxjs';
import { ComponentFactoryResolver, ComponentRef } from '@angular/core';
import { ComponentRegistrationService } from '../../../services/component-registration.service';
import { CatalogService } from '../../../services/catalog.service';
import { SearchBarComponent } from '../../default-components/search-bar/search-bar.component';

describe('SearchPanelComponent', () => {
  let component: SearchPanelComponent;
  let fixture: ComponentFixture<SearchPanelComponent>;

  beforeEach(async(() => {
    const componentRegistrationServiceStub = <any>{
      getRegisteredComponent() { }
    }

    const catalogServiceStub = <any>{
      get selectedCatalog$() {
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
        { provide: CatalogService, useFactory: () => catalogServiceStub },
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
    expect(component.contentComponentKey).toBe(ContentComponentKey.searchBar);
  });

  it('should check loadComponent', () => {
    let catelogService = TestBed.get(CatalogService);
    let componentRegistrationService = TestBed.get(ComponentRegistrationService);
    let componentFactoryResolver = TestBed.get(ComponentFactoryResolver);

    spyOnProperty(catelogService, 'selectedCatalog$', 'get').and.returnValue(of({ id: '1' }));
    spyOn(componentRegistrationService, 'getRegisteredComponent').withArgs('1', ContentComponentKey.searchBar).and.returnValue(SearchBarComponent);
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
});
