import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { TakeoffLaborFacade, TakeoffPricingFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockModule, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { AssemblyTotalPricingAndLaborGridColumnDefinition } from './configuration/assembly-total-pricing-and-labor-column-definition';
import { AssemblyTotalPricingAndLaborComponent } from './assembly-total-pricing-and-labor.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { getCurrencySymbol } from '@angular/common';

describe('AssemblyTotalPricingAndLaborComponent', () => {
  let component: AssemblyTotalPricingAndLaborComponent;
  let fixture: ComponentFixture<AssemblyTotalPricingAndLaborComponent>;
  let estimatesApiMock: EstimatesApi;
  let takeoffPricingFacade: TakeoffPricingFacade;
  let takeoffLaborFacade: TakeoffLaborFacade;

  beforeEach(async () => {
    jest.clearAllMocks();

    // Initialize mocks with minimal default values to satisfy the component's initialization dependencies.
    // These values should not be used for test assertions. Each test can and should override these values as needed.
    estimatesApiMock = MockService(EstimatesApi, { currency: signal('') });

    takeoffPricingFacade = MockService(TakeoffPricingFacade, {
      takeoffPricing$: EMPTY,
    });

    takeoffLaborFacade = MockService(TakeoffLaborFacade, {
      takeoffLabor$: EMPTY,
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
      providers: [{ provide: EstimatesApi, useValue: estimatesApiMock }, provideZoneChangeDetection()],
    })
      .overrideComponent(AssemblyTotalPricingAndLaborComponent, {
        set: {
          imports: [MockModule(SharedUserInterfaceMepGridModule), TranslocoModule],
          providers: [
            { provide: TakeoffPricingFacade, useValue: takeoffPricingFacade },
            { provide: TakeoffLaborFacade, useValue: takeoffLaborFacade },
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

  it('should create when component is initialized', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  describe('column and grid configuration', () => {
    it('should set column definition with correct column properties when component is initialized', () => {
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

    it('should properly load datasource with currency symbol in price column caption when currency is USD', () => {
      // Arrange
      const takeoffPricingSubject = new BehaviorSubject({ priceTotal: 78 } as any);
      const takeoffLaborSubject = new BehaviorSubject({ laborTotal: 100 } as any);
      estimatesApiMock.currency = signal('USD');
      takeoffPricingFacade.takeoffPricing$ = takeoffPricingSubject.asObservable();
      takeoffLaborFacade.takeoffLabor$ = takeoffLaborSubject.asObservable();
      initComponent();

      // Assert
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
          caption:
            'assembliesTakeoffFeature.assemblyTotalPricingAndLabor.labor (assembliesTakeoffFeature.assemblyTotalPricingAndLabor.hrs)',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          dataField: 'priceTotal',
          caption: `assembliesTakeoffFeature.assemblyTotalPricingAndLabor.totalPrice  (${getCurrencySymbol(estimatesApiMock.currency(), 'narrow')})`,
        })
      );
      expect(component.gridOptions.dataSource).toEqual([{ laborTotal: 100, priceTotal: 78 }]);
    });
  });

  describe('datasource reactivity', () => {
    it('should refresh the grid when pricing is updated', () => {
      // Arrange
      const takeoffPricingSubject = new BehaviorSubject({ priceTotal: 78 } as any);
      takeoffPricingFacade.takeoffPricing$ = takeoffPricingSubject.asObservable();
      takeoffLaborFacade.takeoffLabor$ = of({ laborTotal: 0 } as any);
      initComponent();
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh: jest.fn(),
          },
        },
      };

      // Act
      takeoffPricingSubject.next({ priceTotal: 20 });

      // Assert
      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
      expect(component.gridOptions.dataSource).toEqual([expect.objectContaining({ priceTotal: 20 })]);
    });

    it('should update datasource when mepGrid is not assigned', () => {
      // Arrange
      const takeoffPricingSubject = new BehaviorSubject({ priceTotal: 78 } as any);
      takeoffPricingFacade.takeoffPricing$ = takeoffPricingSubject.asObservable();
      takeoffLaborFacade.takeoffLabor$ = of({ laborTotal: 0 } as any);
      initComponent();

      // Act
      takeoffPricingSubject.next({ priceTotal: 100 });

      // Assert
      expect(component.gridOptions.dataSource).toEqual([expect.objectContaining({ priceTotal: 100 })]);
    });

    it('should refresh the grid when labor is updated', () => {
      // Arrange
      const takeoffLaborSubject = new BehaviorSubject({ laborTotal: 120 } as any);
      takeoffLaborFacade.takeoffLabor$ = takeoffLaborSubject.asObservable();
      takeoffPricingFacade.takeoffPricing$ = of({ priceTotal: 0 } as any);
      initComponent();
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh: jest.fn(),
          },
        },
      };

      // Act
      takeoffLaborSubject.next({ laborTotal: 120 });

      // Assert
      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
      expect(component.gridOptions.dataSource).toEqual([expect.objectContaining({ laborTotal: 120 })]);
    });
  });

  describe('Cleanup', () => {
    it('should complete unsubscribe$ when ngOnDestroy is called', () => {
      initComponent();
      jest.spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });
});
