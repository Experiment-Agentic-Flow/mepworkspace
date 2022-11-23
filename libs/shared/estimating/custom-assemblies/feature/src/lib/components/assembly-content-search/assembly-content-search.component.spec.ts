/* tslint:disable:no-unused-variable */
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ContentSearchComponent } from '@hcworkspace/shared/content-search/feature';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { TopazItem } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxToolbarModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';

import { StateService } from '../../application-services/state.service';
import { AssemblyDetailsGridComponent } from '../assembly-details-grid/assembly-details-grid.component';
import { AssemblyContentSearchComponent } from './assembly-content-search.component';

describe('AssemblyContentSearchComponent', () => {
  let component: AssemblyContentSearchComponent;
  let fixture: ComponentFixture<AssemblyContentSearchComponent>;

  const stateServiceStub = MockService(StateService, {
    contentProviders$: EMPTY,
  });

  const assembliesFacadeStub = {
    addAssemblyItem() {},
    addAssemblyItemIn3D() {},
    addTopazItem() {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        AssemblyContentSearchComponent,
        MockComponent(ContentSearchComponent),
        MockComponent(AssemblyDetailsGridComponent),
      ],
      imports: [DxToolbarModule, AngularSvgIconModule, HttpClientTestingModule, TranslocoTestingModule],
      providers: [
        {
          provide: StateService,
          useFactory: () => stateServiceStub,
        },
        { provide: AssembliesFacade, useValue: assembliesFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(AssemblyContentSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should add the content search configuration for each content provider', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.contentProviders$ = of(<any>[
      { id: '1', contentSearchConfig: { providerKey: 'first' } },
      { id: '2', contentSearchConfig: { providerKey: 'second' } },
    ]);

    const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
    fixture.detectChanges();

    const contentSearchComponent = fixture.debugElement
      .query(By.directive(ContentSearchComponent))
      .injector.get(ContentSearchComponent);

    expect(contentSearchComponent.options.providers).toEqual(<any>[
      { providerKey: 'first' },
      { providerKey: 'second' },
    ]);
  });

  describe('onContentSearchReady', () => {
    it('should use default values when an assembly search result is added and the values are undefined', () => {
      const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
      const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);
      const addAssemblyItemSpy = spyOn(assembliesFacade, 'addAssemblyItemIn3D');
      const addTopazItemSpy = spyOn(assembliesFacade, 'addTopazItem');
      const addItemSubject = new Subject();
      const searchOptions = <any>{
        api: {
          events: {
            searchItemAdded$: addItemSubject.asObservable(),
          },
        },
      };
      fixture.componentInstance.onContentSearchReady(searchOptions);
      const expectedItem: TopazItem = {
        id: 'assembly ID',
        itemDescription: 'description',
        size: '1/2',
        price: 0,
        labor: 0,
        priceLaborUnit: 1,
        priceUnit: 1,
        laborUnit: 1,
        measureType: 'Count',
        hasMateria3DImage: false,
      };

      const item = {
        id: 'assembly ID',
        itemDescription: 'description',
        size: '1/2',
        unitPrice: undefined,
        laborHours: undefined,
        priceLaborUnit: 0,
        priceUnit: 0,
        laborUnit: 0,
        measureType: 'Count',
        modelSources: ['buildingData'],
      };
      addItemSubject.next({ data: item });

      expect(addTopazItemSpy).toHaveBeenCalledWith([expectedItem]);
      expect(addAssemblyItemSpy).toHaveBeenCalledWith(expectedItem);
    });

    it('should use the provided values when an topaz search result with values is added', () => {
      const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
      const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);
      const addAssemblyItemSpy = spyOn(assembliesFacade, 'addAssemblyItemIn3D');
      const addTopazItemSpy = spyOn(assembliesFacade, 'addTopazItem');
      const addItemSubject = new Subject();
      const searchOptions = <any>{
        api: {
          events: {
            searchItemAdded$: addItemSubject.asObservable(),
          },
        },
      };
      fixture.componentInstance.onContentSearchReady(searchOptions);
      const expectedItem: TopazItem = {
        id: 'assembly ID',
        itemDescription: 'description',
        size: '1/2',
        price: 2,
        labor: 3,
        priceLaborUnit: 10,
        priceUnit: 3,
        laborUnit: 5,
        measureType: 'Count',
        hasMateria3DImage: false,
      };

      const item = {
        id: 'assembly ID',
        itemDescription: 'description',
        size: '1/2',
        unitPrice: 2,
        laborHours: 3,
        priceLaborUnit: 10,
        priceQuantity: 3,
        laborQuantity: 5,
        measureType: 'Count',
        modelSources: ['buildingData'],
      };
      addItemSubject.next({ data: item });

      expect(addTopazItemSpy).toHaveBeenCalledWith([expectedItem]);
      expect(addAssemblyItemSpy).toHaveBeenCalledWith(expectedItem);
    });

    it('should use the laborQuantity value when an topaz search result with no priceQuantity value is added', () => {
      const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
      const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);
      const addAssemblyItemSpy = spyOn(assembliesFacade, 'addAssemblyItemIn3D');
      const addTopazItemSpy = spyOn(assembliesFacade, 'addTopazItem');
      const addItemSubject = new Subject();
      const searchOptions = <any>{
        api: {
          events: {
            searchItemAdded$: addItemSubject.asObservable(),
          },
        },
      };
      fixture.componentInstance.onContentSearchReady(searchOptions);
      const expectedItem: TopazItem = {
        id: 'assembly ID',
        itemDescription: 'description',
        size: '1/2',
        price: 2,
        labor: 3,
        priceLaborUnit: 10,
        priceUnit: 5,
        laborUnit: 5,
        measureType: 'Count',
        hasMateria3DImage: false,
      };

      const item = {
        id: 'assembly ID',
        itemDescription: 'description',
        size: '1/2',
        unitPrice: 2,
        laborHours: 3,
        priceLaborUnit: 10,
        priceQuantity: 0,
        laborQuantity: 5,
        measureType: 'Count',
        modelSources: ['buildingData'],
      };
      addItemSubject.next({ data: item });

      expect(addTopazItemSpy).toHaveBeenCalledWith([expectedItem]);
      expect(addAssemblyItemSpy).toHaveBeenCalledWith(expectedItem);
    });

    it('should use the priceQuantity value when an topaz search result with no laborQuantity value is added', () => {
      const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
      const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);
      const addAssemblyItemSpy = spyOn(assembliesFacade, 'addAssemblyItemIn3D');
      const addTopazItemSpy = spyOn(assembliesFacade, 'addTopazItem');
      const addItemSubject = new Subject();
      const searchOptions = <any>{
        api: {
          events: {
            searchItemAdded$: addItemSubject.asObservable(),
          },
        },
      };
      fixture.componentInstance.onContentSearchReady(searchOptions);
      const expectedItem: TopazItem = {
        id: 'assembly ID',
        itemDescription: 'description',
        size: '1/2',
        price: 2,
        labor: 3,
        priceLaborUnit: 10,
        priceUnit: 7,
        laborUnit: 7,
        measureType: 'Count',
        hasMateria3DImage: false,
      };

      const item = {
        id: 'assembly ID',
        itemDescription: 'description',
        size: '1/2',
        unitPrice: 2,
        laborHours: 3,
        priceLaborUnit: 10,
        priceQuantity: 7,
        laborQuantity: 0,
        measureType: 'Count',
        modelSources: ['buildingData'],
      };
      addItemSubject.next({ data: item });

      expect(addTopazItemSpy).toHaveBeenCalledWith([expectedItem]);
      expect(addAssemblyItemSpy).toHaveBeenCalledWith(expectedItem);
    });
  });
});
