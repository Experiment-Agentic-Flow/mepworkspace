import { TestBed } from '@angular/core/testing';
import { NEVER, Observable, of } from 'rxjs';
import { EstimateCloseoutFinalPricingComponent } from './estimate-closeout-final-pricing.component';
import { MockService } from 'ng-mocks';
import { Component, Input, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-finalmaster',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class DirectLaborMockComponent {
  @Input() currencySymbol$: Observable<string>;
}

describe('EstimateCloseoutFinalPricingComponent', () => {
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    estimatesApi = MockService(EstimatesApi);
    estimatesApi.currency$ = NEVER;

    TestBed.configureTestingModule({
      declarations: [EstimateCloseoutFinalPricingComponent, DirectLaborMockComponent],
      providers: [{ provide: EstimatesApi, useValue: estimatesApi }, provideZoneChangeDetection()],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutFinalPricingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should return the currency coming from the state service', () => {
    estimatesApi.currency$ = of('USD');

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
