import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { TakeoffLaborFacade, TakeoffPricingFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockModule, MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { AssemblyTotalPricingAndLaborGridColumnDefinition } from './configuration/assembly-total-pricing-and-labor-column-definition';
import { AssemblyTotalPricingAndLaborComponent } from './assembly-total-pricing-and-labor.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('AssemblyTotalPricingAndLaborComponent', () => {
  let component: AssemblyTotalPricingAndLaborComponent;
  let fixture: ComponentFixture<AssemblyTotalPricingAndLaborComponent>;
  const estimatesApiMock = MockService(EstimatesApi);

  const takeoffPricingSubject = new BehaviorSubject({
    price: 38.79,
    priceQuantity: 9,
    priceTotal: 78.45,
  });

  const takeoffLaborSubject = new BehaviorSubject({
    labor: 10,
    laborUnit: 'hr',
    laborTotal: 100,
    laborQuantity: 0,
    laborValues: [],
  });

  beforeEach(async () => {
    // Initialize mocks with minimal default values to satisfy the component's initialization dependencies.
    // These values should not be used for test asssertions. Each test can and should override these values as needed.
    estimatesApiMock.currency = signal('');

    takeoffPricingSubject.next({ price: 38.79, priceQuantity: 9, priceTotal: 78.45 });
    takeoffLaborSubject.next({ labor: 10, laborUnit: 'hr', laborTotal: 100, laborQuantity: 0, laborValues: [] });

    const takeoffPricingFacade = MockService(TakeoffPricingFacade, {
      takeoffPricing$: takeoffPricingSubject.asObservable(),
    });

    const takeoffLaborFacade = MockService(TakeoffLaborFacade, {
      takeoffLabor$: takeoffLaborSubject.asObservable(),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        { provide: EstimatesApi, useValue: estimatesApiMock },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(AssemblyTotalPricingAndLaborComponent, {
        set: {
          imports: [MockModule(SharedUserInterfaceMepGridModule), TranslocoModule],
          providers: [
            { provide: TakeoffPricingFacade, useFactory: () => takeoffPricingFacade },
            { provide: TakeoffLaborFacade, useFactory: () => takeoffLaborFacade },
            AssemblyTotalPricingAndLaborGridColumnDefinition,
          ],
        },
      })
      .compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(AssemblyTotalPricingAndLaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set the column definition data depending on the currency string', () => {
      const expectedCurrency = 'USD';
      estimatesApiMock.currency = signal(expectedCurrency);
      initComponent();

      expect(component.gridOptions).toEqual(
        expect.objectContaining({
          allowColumnReordering: false,
          allowColumnResizing: true,
          editing: expect.objectContaining({
            mode: 'cell',
          }),
        })
      );

      expect(component.gridOptions.columns[0]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          dataField: 'laborTotal',
          caption: "assembliesTakeoffFeature.assemblyTotalPricingAndLabor.totalLabor (assembliesTakeoffFeature.assemblyTotalPricingAndLabor.hrs)",
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          dataField: 'priceTotal',
          caption: 'assembliesTakeoffFeature.assemblyTotalPricingAndLabor.totalPrice  ($)',
        })
      );

      expect(component.gridOptions.dataSource).toEqual([{ laborTotal: 100, priceTotal: 78.45 }]);
    });

    it('should set the column definition with correct column properties', () => {
      initComponent();

      expect(component.gridOptions.columns[0]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          dataField: 'laborTotal',
          alignment: 'right',
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          dataField: 'priceTotal',
          alignment: 'right',
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
        })
      );
    });

    it('should reload the datasource when pricing is updated and refresh the grid', () => {
      initComponent();
      expect(component.gridOptions.dataSource).toEqual([{ laborTotal: 100, priceTotal: 78.45 }]);

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh: jest.fn(),
          },
        },
      };

      takeoffPricingSubject.next({
        price: 10,
        priceQuantity: 5,
        priceTotal: 20,
      });

      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
      expect(component.gridOptions.dataSource).toEqual([{ laborTotal: 100, priceTotal: 20 }]);
    });

    it('should update datasource without mepGrid assigned', () => {
      initComponent();

      takeoffPricingSubject.next({
        price: 50,
        priceQuantity: 2,
        priceTotal: 100,
      });

      expect(component.gridOptions.dataSource).toEqual([{ laborTotal: 100, priceTotal: 100 }]);
    });

     it('should reload the datasource when labor is updated and refresh the grid', () => {
      initComponent();
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh: jest.fn(),
          },
        },
      };

      takeoffLaborSubject.next({
        labor: 10,
        laborQuantity: 5,
        laborTotal: 120,
        laborUnit: 'hr',
        laborValues: [],
      });

      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
      expect(component.gridOptions.dataSource).toEqual([{ laborTotal: 120, priceTotal: 78.45 }]);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe observables', () => {
      const fixture = TestBed.createComponent(AssemblyTotalPricingAndLaborComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });
});
