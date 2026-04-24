import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TakeoffPricingFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { AssemblyTotalPricingAndLaborGridColumnDefinition } from './configuration/assembly-total-pricing-and-labor-column-definition';
import { AssemblyTotalPricingAndLaborComponent } from './assembly-total-pricing-and-labor.component';

describe('AssemblyTotalPricingAndLaborComponent', () => {
  let component: AssemblyTotalPricingAndLaborComponent;
  let fixture: ComponentFixture<AssemblyTotalPricingAndLaborComponent>;

  const takeoffPricingSubject = new BehaviorSubject({
    price: 38.79,
    priceQuantity: 9,
    priceTotal: 78.45,
  });

  beforeEach(async () => {
    const takeoffPricingFacade = MockService(TakeoffPricingFacade, {
      takeoffPricing$: takeoffPricingSubject.asObservable(),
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
        FormsModule,
        ReactiveFormsModule,
      ],
      declarations: [AssemblyTotalPricingAndLaborComponent, MockComponent(MEPGridComponent)],
      providers: [
        AssemblyTotalPricingAndLaborGridColumnDefinition,
        { provide: TakeoffPricingFacade, useFactory: () => takeoffPricingFacade },
        provideZoneChangeDetection()
      ],
    })
      .overrideComponent(AssemblyTotalPricingAndLaborComponent, {
        set: {
          providers: [
            {
              provide: TakeoffPricingFacade,
              useFactory: () => takeoffPricingFacade,
            },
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
      initComponent();

      takeoffPricingSubject.next({ price: 38.79, priceQuantity: 9, priceTotal: 78.45 });

      component.ngOnInit();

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
          caption: 'coreTakeoffFeature.takeoffPricing.price  ($)',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          caption: 'coreTakeoffFeature.takeoffPricing.priceUnit',
        })
      );
      expect(component.gridOptions.columns[2]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          caption: 'coreTakeoffFeature.takeoffPricing.totalPrice  ($)',
        })
      );

      expect(component.gridOptions.dataSource).toEqual([{ price: 38.79, priceQuantity: 9, priceTotal: 78.45 }]);
    });

    it('should set the column definition data depending on the isEditable', () => {
      initComponent();

      takeoffPricingSubject.next({ price: 38.79, priceQuantity: 9, priceTotal: 78.45 });

      component.ngOnInit();

      expect(component.gridOptions.columns[0]).toEqual(
        expect.objectContaining({
          allowEditing: true,
          caption: 'coreTakeoffFeature.takeoffPricing.price  ($)',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        expect.objectContaining({
          allowEditing: true,
          caption: 'coreTakeoffFeature.takeoffPricing.priceUnit',
        })
      );
      expect(component.gridOptions.columns[2]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          caption: 'coreTakeoffFeature.takeoffPricing.totalPrice  ($)',
        })
      );
    });

    it('should reload the datasource when pricing is updated and refresh the grid', () => {
      initComponent();
      component.ngOnInit();
      fixture.detectChanges();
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
      expect(component.gridOptions.dataSource).toEqual([{ price: 10, priceQuantity: 5, priceTotal: 20 }]);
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
