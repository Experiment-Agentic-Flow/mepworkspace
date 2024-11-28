import { TestBed } from '@angular/core/testing';
import { NEVER, of } from 'rxjs';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';

import { EstimateCloseoutFinalPricingComponent } from './estimate-closeout-final-pricing.component';
import { MockComponent, MockService } from 'ng-mocks';
import { DirectlaborComponent } from '../../directlabor/directlabor.component';

describe('EstimateCloseoutFinalPricingComponent', () => {
  let closeoutStateService: CloseoutStateService;

  beforeEach(() => {
    closeoutStateService = MockService(CloseoutStateService);
    closeoutStateService.currency$ = NEVER;

    TestBed.configureTestingModule({
      declarations: [EstimateCloseoutFinalPricingComponent, MockComponent(DirectlaborComponent)],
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
