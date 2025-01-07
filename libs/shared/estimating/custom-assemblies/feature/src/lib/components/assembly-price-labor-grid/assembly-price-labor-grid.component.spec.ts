import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { CalculationBaseType, ItemSourceType, MeasureType } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

import { StateService } from '../../application-services/state.service';
import { AssemblyPriceLaborGridComponent } from './assembly-price-labor-grid.component';
import { AssemblyPriceLaborGridConfig } from './configuration/assembly-price-labor-grid-config';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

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
      get: () => { },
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
      imports: [AssemblyPriceLaborGridComponent],
      providers: [
        {
          provide: AssemblyPriceLaborGridConfig,
          useFactory: () =>
            MockService(AssemblyPriceLaborGridConfig, {
              getGridOptions: () => mockGridOptions,
            }),
        },
        { provide: TranslocoService, useValue: { translate: () => { return '' } } },
        { provide: TranslocoLocaleService, useValue: { getCurrencySymbol: () => { return '' } } },
        { provide: AssembliesFacade, useValue: assembliesFacadeStub },
        {
          provide: StateService,
          useValue: stateServiceStub,
        },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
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
          source: ItemSourceType.Topaz,
          sourceId: '11',
          calculationBase: CalculationBaseType.Count,
          measureType: MeasureType.Count,
          quantity: 20,
          frequency: 1,
          itemDescription: '',
          size: '',
          price: 2,
          labor: 6,
          priceUnit: 1,
          laborUnit: 1,
          catalogNumber: 'catalogNumber',
          manufacturerName: 'manufacturerName',
          installationType: 'installationType',
          color: 'color',
          material: 'material',
          finish: 'finish',
        },
        {
          id: '2',
          source: ItemSourceType.Topaz,
          sourceId: '11',
          calculationBase: CalculationBaseType.Count,
          measureType: MeasureType.Count,
          quantity: 6,
          frequency: 1,
          itemDescription: '',
          size: '',
          price: 3,
          labor: 4,
          priceUnit: 2,
          laborUnit: 2,
          catalogNumber: 'catalogNumber',
          manufacturerName: 'manufacturerName',
          installationType: 'installationType',
          color: 'color',
          material: 'material',
          finish: 'finish',
        }
      ])
    );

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
          id: '1',
          source: ItemSourceType.Topaz,
          sourceId: '11',
          calculationBase: CalculationBaseType.Count,
          measureType: MeasureType.Count,
          quantity: 5,
          frequency: 1,
          itemDescription: '',
          size: '',
          price: 250,
          labor: 12,
          priceUnit: 3,
          laborUnit: 4,
          catalogNumber: 'catalogNumber',
          manufacturerName: 'manufacturerName',
          installationType: 'installationType',
          color: 'color',
          material: 'material',
          finish: 'finish',
        },
        {
          id: '2',
          source: ItemSourceType.Topaz,
          sourceId: '11',
          calculationBase: CalculationBaseType.Count,
          measureType: MeasureType.Count,
          quantity: 10,
          frequency: 1,
          itemDescription: '',
          size: '',
          price: 1500,
          labor: 225,
          priceUnit: 3,
          laborUnit: 4,
          catalogNumber: 'catalogNumber',
          manufacturerName: 'manufacturerName',
          installationType: 'installationType',
          color: 'color',
          material: 'material',
          finish: 'finish',
        }
      ];

      initComponent();
      const result = component.calculatePriceAndLabor(assemblyItems);

      expect(result[0].price.toFixed()).toEqual('5417');
      expect(result[0].labor).toEqual(577.5);
    });

    it('should calculate total price and labor per assembly unit', () => {
      const assemblyItems = [
        {
          id: '1',
          source: ItemSourceType.Topaz,
          sourceId: '11',
          calculationBase: CalculationBaseType.Count,
          measureType: MeasureType.Count,
          quantity: 5,
          frequency: 1,
          itemDescription: '',
          size: '',
          price: 250,
          labor: 12,
          priceUnit: 2,
          laborUnit: 4,
          catalogNumber: 'catalogNumber',
          manufacturerName: 'manufacturerName',
          installationType: 'installationType',
          color: 'color',
          material: 'material',
          finish: 'finish',
        },
        {
          id: '2',
          source: ItemSourceType.Topaz,
          sourceId: '11',
          calculationBase: CalculationBaseType.Count,
          measureType: MeasureType.Count,
          quantity: 22,
          frequency: 1,
          itemDescription: '',
          size: '',
          price: 1500,
          labor: 225,
          priceUnit: 3,
          laborUnit: 5,
          catalogNumber: 'catalogNumber',
          manufacturerName: 'manufacturerName',
          installationType: 'installationType',
          color: 'color',
          material: 'material',
          finish: 'finish',
        }
      ];

      initComponent();

      const result = component.calculatePriceAndLabor(assemblyItems);

      expect(result[0].price).toEqual(11625);
      expect(result[0].labor).toEqual(1005);
    });

    it('should map assembly items to topazItems before calculate total price and labor per assembly unit', () => {
      const assemblyItems = [
        {
          id: '1',
          source: ItemSourceType.Topaz,
          sourceId: '11',
          calculationBase: CalculationBaseType.Count,
          measureType: MeasureType.Count,
          quantity: 5,
          frequency: 1,
          itemDescription: '',
          size: '',
          price: 250,
          labor: 12,
          priceUnit: 3,
          laborUnit: 4,
          catalogNumber: 'catalogNumber',
          manufacturerName: 'manufacturerName',
          installationType: 'installationType',
          color: 'color',
          material: 'material',
          finish: 'finish',
        }
      ];

      initComponent();

      const result = component.calculatePriceAndLabor(assemblyItems);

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
