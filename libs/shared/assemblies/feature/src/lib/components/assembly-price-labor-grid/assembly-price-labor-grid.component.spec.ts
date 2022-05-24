import { TestBed } from '@angular/core/testing';
import { AssembliesService } from '@hcworkspace/shared/assemblies/data-access';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockService } from 'ng-mocks';

import { AssemblyPriceLaborGridComponent } from './assembly-price-labor-grid.component';
import { AssemblyPriceLaborGridConfig } from './configuration/assembly-price-labor-grid-config';

describe('AssemblyPriceLaborGridComponent', () => {
  const mockGridOptions = {
    columns: [{ dataField: 'price' }, { dataField: 'labor' }],
    toolbarOptions: {} as any,
    editing: {} as any,
  } as MEPGridOptions;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AssemblyPriceLaborGridComponent],
      providers: [
        {
          provide: AssemblyPriceLaborGridConfig,
          useFactory: () =>
            MockService(AssemblyPriceLaborGridConfig, {
              getGridOptions: () => mockGridOptions,
            }),
        },
        {
          provide: AssembliesService,
          useFactory: () =>
            MockService(AssembliesService, {
              getAssemblyItems: () => [],
            }),
        },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AssemblyPriceLaborGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should setup grid options', () => {
    const fixture = TestBed.createComponent(AssemblyPriceLaborGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.gridOptions.editing.mode).toEqual('cell');
    expect(component.gridOptions.wordWrapEnabled).toEqual(true);
    expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
    expect(component.gridOptions.toolbarOptions.items).toEqual([]);
    expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(component.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
  });

  it('should calculate total price and labor per assembly unit', () => {
    const items = [
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
    ];

    const fixture = TestBed.createComponent(AssemblyPriceLaborGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const result = component.calculatePriceAndLabor(items);

    expect(result[0].price).toEqual(455);
    expect(result[0].labor).toEqual(55.5);
  });

  it('should should call deselectAll when selection is changed', () => {
    const fixture = TestBed.createComponent(AssemblyPriceLaborGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const event = {
      component: {
        deselectAll: jasmine.createSpy(),
      },
    };

    component.onSelectionChanged(event);

    expect(event.component.deselectAll).toHaveBeenCalled();
  });
});
