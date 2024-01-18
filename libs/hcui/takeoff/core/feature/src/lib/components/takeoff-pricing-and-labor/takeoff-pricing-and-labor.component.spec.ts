import { TestBed, waitForAsync } from '@angular/core/testing';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent } from 'ng-mocks';
import { TakeoffPricingAndLaborComponent } from './takeoff-pricing-and-labor.component';
import { TakeoffLaborComponent } from '../takeoff-labor/takeoff-labor.component';
import { TakeoffPricingComponent } from '../takeoff-pricing/takeoff-pricing.component';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('TakeoffPricingAndLaborComponent', () => {
  
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        FormsModule, 
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      
      ],
      declarations: [
        TakeoffPricingAndLaborComponent, 
        MockComponent(TakeoffLaborComponent),
        MockComponent(TakeoffPricingComponent)
      ],
      providers: [ 
      ],
    }).compileComponents();
  }));

  beforeEach(() => {});

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffPricingAndLaborComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('TakeoffLaborComponent', () => {
    it('should set the values on the TakeoffLabor component passed in as input values', () => {
      const fixture = TestBed.createComponent(TakeoffPricingAndLaborComponent);
      const component = fixture.componentInstance;
      const expectedForm = new FormGroup({});
      component.laborIsEditable = true;
      component.showLaborQuantity = false;
      component.laborColumnCaption = "Test Caption";
      component.takeoffForm = expectedForm;

      fixture.detectChanges();

      const laborComponent = fixture.debugElement
        .query(By.directive(TakeoffLaborComponent))
        .injector.get(TakeoffLaborComponent);

      expect(laborComponent.takeoffForm).toBe(expectedForm);
      expect(laborComponent.laborColumnCaption).toBe("Test Caption");
      expect(laborComponent.showLaborQuantity).toBe(false);
      expect(laborComponent.isEditable).toBe(true);
    });
  });

  describe('TakeoffPricingComponent', () => {
    it('should set the values on the Takeoff Pricing component passed in as input values', () => {
      const fixture = TestBed.createComponent(TakeoffPricingAndLaborComponent);
      const component = fixture.componentInstance;
      const expectedForm = new FormGroup({});
      component.currency = "USD";
      component.pricingIsEditable = true;
      component.showPriceQuantity = false;
      component.priceColumnCaption = "Test Caption";
      component.takeoffForm = expectedForm;

      fixture.detectChanges();

      const pricingComponent = fixture.debugElement
        .query(By.directive(TakeoffPricingComponent))
        .injector.get(TakeoffPricingComponent);

      expect(pricingComponent.takeoffForm).toBe(expectedForm);
      expect(pricingComponent.priceColumnCaption).toBe("Test Caption");
      expect(pricingComponent.showPriceQuantity).toBe(false);
      expect(pricingComponent.isEditable).toBe(true);
      expect(pricingComponent.currency).toBe("USD");
    });
  });
  
});
