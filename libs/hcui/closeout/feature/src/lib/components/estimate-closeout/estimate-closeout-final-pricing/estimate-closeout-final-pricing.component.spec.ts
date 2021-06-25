import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';

import { EstimateCloseoutFinalPricingComponent } from './estimate-closeout-final-pricing.component';

describe('EstimateCloseoutFinalPricingComponent', () => {
  const closeoutStateService = <any>{
    get currency$() {
      return of();
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EstimateCloseoutFinalPricingComponent],
      providers: [{ provide: CloseoutStateService, useFactory: () => closeoutStateService }],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutFinalPricingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should return the currency coming from the state service', () => {
    const stateService = TestBed.inject(CloseoutStateService);
    spyOnProperty(stateService, 'currency$').and.returnValue(of('USD'));

    const fixture = TestBed.createComponent(EstimateCloseoutFinalPricingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emits = [];
    component.currency$.subscribe((data) => {
      emits.push(data);
    });

    expect(emits[0]).toEqual('USD');
  });
});
