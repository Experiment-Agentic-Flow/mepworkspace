import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyItem, CalculationBaseType, MeasureType, TopazItem } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';

import { StateService } from '../../application-services/state.service';
import { AssemblyPriceLaborGridComponent } from './assembly-price-labor-grid.component';
import { AssemblyPriceLaborGridConfig } from './configuration/assembly-price-labor-grid-config';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('AssemblyPriceLaborGridComponent', () => {
  let component: AssemblyPriceLaborGridComponent;
  let fixture: ComponentFixture<AssemblyPriceLaborGridComponent>;

  const mockGridOptions = {
    columns: [{ dataField: 'price' }, { dataField: 'labor' }],
    toolbarOptions: {} as any,
    editing: {} as any,
  } as MEPGridOptions;
  const activatedRouteMock = {
    paramMap: of({
      get: () => {},
    }),
  } as any;

  const assembliesFacadeStub = {
    get assemblyItems$() {
      return of();
    },
    get topazItems$() {
      return of();
    },
  };
  const stateServiceStub = {
    get isSplitPriceLaborEnabled$() {
      return of();
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssemblyPriceLaborGridComponent, TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      providers: [
        {
          provide: AssemblyPriceLaborGridConfig,
          useFactory: () =>
            MockService(AssemblyPriceLaborGridConfig, {
              getGridOptions: () => mockGridOptions,
            }),
        },
        { provide: AssembliesFacade, useValue: assembliesFacadeStub },
        {
          provide: StateService,
          useValue: stateServiceStub,
        },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents()
    
    TestBed.overrideComponent(AssemblyPriceLaborGridComponent, {
      set: {
        imports: [],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });
  });

  function initComponent() {
    fixture = TestBed.createComponent(AssemblyPriceLaborGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  it('should setup grid options', () => {
    initComponent();

    expect(component.gridOptions.editing.mode).toEqual('cell');
    expect(component.gridOptions.wordWrapEnabled).toEqual(true);
    expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
    expect(component.gridOptions.toolbarOptions.items).toEqual([]);
    expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(component.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
  });

  it(`should call 'calculatePriceAndLabor' when selectedAssemblyId is not null`, () => {
    const fixture = TestBed.createComponent(AssemblyPriceLaborGridComponent);
    const component = fixture.componentInstance;
    const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);
    jest.spyOn(assembliesFacade, 'assemblyItems$', 'get').mockReturnValue(
      of([
        {
          id: '1',
          topazId: '11',
          base: CalculationBaseType.Count,
          quantity: 5,
        },
      ])
    );
    jest.spyOn(assembliesFacade, 'topazItems$', 'get').mockReturnValue(
      of([
        {
          id: '12',
          itemDescription: 'description 1',
          size: '1/2',
          price: 5,
          labor: 2,
          priceUnit: 5,
          laborUnit: 2,
          measureType: MeasureType.Count,
          hasMateria3DImage: true,
        },
        {
          id: '11',
          itemDescription: 'description 2',
          size: '3/4',
          price: 5,
          labor: 2,
          priceUnit: 5,
          laborUnit: 2,
          measureType: MeasureType.Count,
          hasMateria3DImage: true,
        },
      ])
    );
    const stateService: StateService = TestBed.inject(StateService);

    const calculatePriceAndLaborSpy = jest.spyOn(component, 'calculatePriceAndLabor');
    const activatedRouteSub = TestBed.inject(ActivatedRoute) as any;
    activatedRouteSub.paramMap = of({
      get: () => '2',
    } as any);

    fixture.detectChanges();

    expect(component.selectedAssemblyId).toEqual('2');
    expect(calculatePriceAndLaborSpy).toHaveBeenCalledTimes(1);
  });

  describe('calculatePriceAndLabor', () => {
    it('should calculate total price and labor per assembly unit', () => {
      const assemblyItems = [
        {
          base: CalculationBaseType.Count,
          quantity: 5,
          id: '11',
          topazId: '11TopazId',
        },
        {
          base: CalculationBaseType.Count,
          quantity: 22,
          id: '21',
          topazId: '21TopazId',
        },
      ] as AssemblyItem[];

      const topazItems = [
        {
          itemDescription: 'Item description 1',
          size: '1/2',
          price: 250,
          labor: 12,
          priceUnit: 3,
          laborUnit: 4,
          id: '11TopazId',
        },
        {
          itemDescription: 'Item description 2',
          size: '3/4',
          price: 1500,
          labor: 225,
          priceUnit: 3,
          laborUnit: 4,
          id: '21TopazId',
        },
      ] as TopazItem[];
      initComponent();
      const result = component.calculatePriceAndLabor(assemblyItems, topazItems);

      expect(result[0].price.toFixed()).toEqual('11417');
      expect(result[0].labor).toEqual(1252.5);
    });

    it('should calculate total price and labor per assembly unit', () => {
      const assemblyItems = [
        {
          base: CalculationBaseType.Count,
          quantity: 5,
          id: '11',
          topazId: '11TopazId',
        },
        {
          base: CalculationBaseType.Count,
          quantity: 22,
          id: '21',
          topazId: '21TopazId',
        },
      ] as AssemblyItem[];

      const topazItems = [
        {
          itemDescription: 'Item description 1',
          size: '1/2',
          price: 250,
          labor: 12,
          priceUnit: 2,
          laborUnit: 4,
          id: '11TopazId',
        },
        {
          itemDescription: 'Item description 2',
          size: '3/4',
          price: 1500,
          labor: 225,
          priceUnit: 3,
          laborUnit: 5,
          id: '21TopazId',
        },
      ] as TopazItem[];
      initComponent();

      const result = component.calculatePriceAndLabor(assemblyItems, topazItems);

      expect(result[0].price).toEqual(11625);
      expect(result[0].labor).toEqual(1005);
    });

    it('should map assembly items to topazItems before calculate total price and labor per assembly unit', () => {
      const assemblyItems = [
        {
          base: CalculationBaseType.Count,
          quantity: 5,
          id: '11',
          topazId: '11TopazId',
        },
      ] as AssemblyItem[];

      const topazItems = [
        {
          itemDescription: 'Item description 1',
          size: '1/2',
          price: 250,
          labor: 12,
          priceUnit: 3,
          laborUnit: 4,
          id: '11TopazId',
        },
        {
          itemDescription: 'Item description 2',
          size: '3/4',
          price: 1500,
          labor: 225,
          priceUnit: 3,
          laborUnit: 4,
          id: '21TopazId',
        },
      ] as TopazItem[];
      const isSplitPriceLaborEnabled = false;
      initComponent();

      const result = component.calculatePriceAndLabor(assemblyItems, topazItems);

      expect(result[0].price.toFixed()).toEqual('417');
      expect(result[0].labor).toEqual(15);
      expect(result.length).toEqual(1);
    });
  });

  describe('onSelectionChanged ', () => {
    it('should call deselectAll when selection is changed', () => {
      initComponent();

      const event = {
        component: {
          deselectAll: jest.fn(),
        },
      };

      component.onSelectionChanged(event);

      expect(event.component.deselectAll).toHaveBeenCalled();
    });
  });
});
