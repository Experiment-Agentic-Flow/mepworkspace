import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DistributorPricingFacade } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';

import { PricingResultsComponent } from './pricing-results.component';

describe('PriceResultsComponent', () => {
  let component: PricingResultsComponent;
  let fixture: ComponentFixture<PricingResultsComponent>;

  beforeEach(async () => {
    const distributorPricingFacadeStub = MockService(DistributorPricingFacade, {
      selectedDistributors$: of([]),
    });
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [PricingResultsComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DistributorPricingFacade, useFactory: () => distributorPricingFacadeStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PricingResultsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('pricingResultsGrid', () => {
    it('should not allow grid editing', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing.allowUpdating).toBeFalsy();
    });
  });
});
