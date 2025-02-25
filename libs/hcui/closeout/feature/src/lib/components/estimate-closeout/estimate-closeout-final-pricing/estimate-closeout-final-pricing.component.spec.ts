import { TestBed } from '@angular/core/testing';
import { NEVER, Observable, of } from 'rxjs';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';

import { EstimateCloseoutFinalPricingComponent } from './estimate-closeout-final-pricing.component';
import { MockService } from 'ng-mocks';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-finalmaster', 
  template: '',
  standalone: false
})
class DirectLaborMockComponent {
  @Input() currencySymbol$: Observable<string>;
}

describe('EstimateCloseoutFinalPricingComponent', () => {
  let closeoutStateService: CloseoutStateService;

  beforeEach(() => {
    closeoutStateService = MockService(CloseoutStateService);
    closeoutStateService.currency$ = NEVER;

    TestBed.configureTestingModule({
      declarations: [EstimateCloseoutFinalPricingComponent, DirectLaborMockComponent],
      providers: [{ provide: CloseoutStateService, useValue: closeoutStateService }],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutFinalPricingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should return the currency coming from the state service', () => {
    closeoutStateService.currency$ = of('USD');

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
