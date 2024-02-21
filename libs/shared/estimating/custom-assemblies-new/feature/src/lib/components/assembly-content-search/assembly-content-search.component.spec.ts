/* tslint:disable:no-unused-variable */
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { AssemblyItem, CalculationBaseType, MeasureType, TopazItem } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';

import { StateService } from '../../application-services/state.service';
import { AssemblyContentSearchComponent } from './assembly-content-search.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Guid } from 'guid-typescript';

describe('AssemblyContentSearchComponent', () => {
  let component: AssemblyContentSearchComponent;
  let fixture: ComponentFixture<AssemblyContentSearchComponent>;

  const fakeGuid = '10000001-1000-0000-0000-000000000000';
  const fakeGuidAsGuid = Guid.parse(fakeGuid);
  jest.spyOn(Guid, 'create').mockReturnValue(fakeGuidAsGuid);

  const stateServiceStub = MockService(StateService, {
    contentProviders$: EMPTY,
  });

  const assembliesFacadeStub = {
    addAssemblyItem() {},
    addAssemblyItemIn3D() {},
    addTopazItem() {},
  };

  beforeEach(async () => {
    const translocoServiceStub: TranslocoService = <any> {
      selectTranslate(key) {
        return of(key);
      },
      translate(key) {
        return key;
      },
      config: {
        availableLangs: ['en-en'],
        defaultLang: 'en-en',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    await TestBed.configureTestingModule({
      imports: [ 
        AssemblyContentSearchComponent,
        AngularSvgIconModule.forRoot(),
        HttpClientTestingModule,
      ],
      providers: [
        {
          provide: StateService,
          useFactory: () => stateServiceStub,
        },
        { provide: AssembliesFacade, useValue: assembliesFacadeStub },
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
      ],
    }).compileComponents();

    TestBed.overrideComponent(AssemblyContentSearchComponent, {
      set: {
        imports: [
          TranslocoTestingModule,
        ],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });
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

    expect(fixture.componentInstance.contentSearchOptions.providers).toEqual(<any>[
      { providerKey: 'first' },
      { providerKey: 'second' },
    ]);
  });

  describe('onContentSearchReady', () => {
    it('should use default values when an assembly search result is added and the values are undefined', () => {
      const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
      const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);
      const addAssemblyItemSpy = jest.spyOn(assembliesFacade, 'addAssemblyItem');
      const addTopazItemSpy = jest.spyOn(assembliesFacade, 'addTopazItem');
      const addItemSubject = new Subject<any>();
      const searchOptions = <any>{
        api: {
          events: {
            searchItemsAdded$: addItemSubject.asObservable(),
          },
        },
      };
      fixture.componentInstance.onContentSearchReady(searchOptions);
      const expectedTopazItem: TopazItem = {
        id: 'assembly ID',
        itemDescription: 'description',
        size: '1/2',
        price: 0,
        labor: 0,
        priceUnit: 1,
        laborUnit: 1,
        measureType: MeasureType.Count,
        hasMateria3DImage: false,
      };
      const expectedAssemblyItem: AssemblyItem = {
        id: fakeGuid,
        topazId: expectedTopazItem.id,
        quantity: 0,
        base: CalculationBaseType.Count,
      };

      const item = {
        id: 'assembly ID',
        itemDescription: 'description',
        size: '1/2',
        unitPrice: undefined,
        laborHours: undefined,
        priceUnit: 0,
        laborUnit: 0,
        measureType: MeasureType.Count,
        modelSources: ['buildingData'],
      };
      addItemSubject.next({ data: [item] });

      expect(addTopazItemSpy).toHaveBeenCalledWith([expectedTopazItem]);
      expect(addAssemblyItemSpy).toHaveBeenCalledWith(expectedAssemblyItem);
    });

    it('should use the provided values when an topaz search result with values is added', () => {
      const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
      const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);
      const addAssemblyItemSpy = jest.spyOn(assembliesFacade, 'addAssemblyItem');
      const addTopazItemSpy = jest.spyOn(assembliesFacade, 'addTopazItem');
      const addItemSubject = new Subject<any>();
      const searchOptions = <any>{
        api: {
          events: {
            searchItemsAdded$: addItemSubject.asObservable(),
          },
        },
      };
      fixture.componentInstance.onContentSearchReady(searchOptions);
      const expectedTopazItem: TopazItem = {
        id: 'assembly ID',
        itemDescription: 'description',
        size: '1/2',
        price: 2,
        labor: 3,
        priceUnit: 3,
        laborUnit: 5,
        measureType: MeasureType.Count,
        hasMateria3DImage: false,
      };
      const expectedAssemblyItem: AssemblyItem = {
        id: fakeGuid,
        topazId: expectedTopazItem.id,
        quantity: 0,
        base: CalculationBaseType.Count,
      };

      const item = {
        id: 'assembly ID',
        itemDescription: 'description',
        size: '1/2',
        unitPrice: 2,
        laborHours: 3,
        priceQuantity: 3,
        laborQuantity: 5,
        measureType:MeasureType.Count,
        modelSources: ['buildingData'],
      };
      addItemSubject.next({ data: [item] });

      expect(addTopazItemSpy).toHaveBeenCalledWith([expectedTopazItem]);
      expect(addAssemblyItemSpy).toHaveBeenCalledWith(expectedAssemblyItem);
    });

    it('should use the laborQuantity value when an topaz search result with no priceQuantity value is added', () => {
      const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
      const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);
      const addAssemblyItemSpy = jest.spyOn(assembliesFacade, 'addAssemblyItem');
      const addTopazItemSpy = jest.spyOn(assembliesFacade, 'addTopazItem');
      const addItemSubject = new Subject<any>();
      const searchOptions = <any>{
        api: {
          events: {
            searchItemsAdded$: addItemSubject.asObservable(),
          },
        },
      };
      fixture.componentInstance.onContentSearchReady(searchOptions);
      const expectedTopazItem: TopazItem = {
        id: 'assembly ID',
        itemDescription: 'description',
        size: '1/2',
        price: 2,
        labor: 3,
        priceUnit: 5,
        laborUnit: 5,
        measureType: MeasureType.Count,
        hasMateria3DImage: false,
      };
      const expectedAssemblyItem: AssemblyItem = {
        id: fakeGuid,
        topazId: expectedTopazItem.id,
        quantity: 0,
        base: CalculationBaseType.Count,
      };

      const item = {
        id: 'assembly ID',
        itemDescription: 'description',
        size: '1/2',
        unitPrice: 2,
        laborHours: 3,
        priceQuantity: 0,
        laborQuantity: 5,
        measureType: MeasureType.Count,
        modelSources: ['buildingData'],
      };
      addItemSubject.next({ data: [item] });

      expect(addTopazItemSpy).toHaveBeenCalledWith([expectedTopazItem]);
      expect(addAssemblyItemSpy).toHaveBeenCalledWith(expectedAssemblyItem);
    });

    it('should use the priceQuantity value when an topaz search result with no laborQuantity value is added', () => {
      const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
      const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);
      const addAssemblyItemSpy = jest.spyOn(assembliesFacade, 'addAssemblyItem');
      const addTopazItemSpy = jest.spyOn(assembliesFacade, 'addTopazItem');
      const addItemSubject = new Subject<any>();
      const searchOptions = <any>{
        api: {
          events: {
            searchItemsAdded$: addItemSubject.asObservable(),
          },
        },
      };
      fixture.componentInstance.onContentSearchReady(searchOptions);
      const expectedTopazItem: TopazItem = {
        id: 'assembly ID',
        itemDescription: 'description',
        size: '1/2',
        price: 2,
        labor: 3,
        priceUnit: 7,
        laborUnit: 7,
        measureType: MeasureType.Count,
        hasMateria3DImage: false,
      };
      const expectedAssemblyItem: AssemblyItem = {
        id: fakeGuid,
        topazId: expectedTopazItem.id,
        quantity: 0,
        base: CalculationBaseType.Count,
      };

      const item = {
        id: 'assembly ID',
        itemDescription: 'description',
        size: '1/2',
        unitPrice: 2,
        laborHours: 3,
        priceQuantity: 7,
        laborQuantity: 0,
        measureType: MeasureType.Count,
        modelSources: ['buildingData'],
      };
      addItemSubject.next({ data: [item] });

      expect(addTopazItemSpy).toHaveBeenCalledWith([expectedTopazItem]);
      expect(addAssemblyItemSpy).toHaveBeenCalledWith(expectedAssemblyItem);
    });
  });
});
