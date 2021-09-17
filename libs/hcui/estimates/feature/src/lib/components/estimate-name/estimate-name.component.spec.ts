import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateNameComponent } from './estimate-name.component';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { of, EMPTY } from 'rxjs';

describe('EstimateNameComponent', () => {

  beforeEach(waitForAsync(() => {
    const estimateFacadeStub = {
      get selectedEstimate$() { return; }
    };

    TestBed.configureTestingModule({
      declarations: [ EstimateNameComponent ],
      providers: [{ provide: EstimatesFacade, useFactory: () => estimateFacadeStub }]
    })
    .compileComponents();
  }));

  it('should create', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimatesFacade, 'selectedEstimate$').and.returnValue(EMPTY);

    const testfixture = TestBed.createComponent(EstimateNameComponent);
    const subject = testfixture.componentInstance;

    expect(subject).toBeTruthy();
  });

  it('should display the current estimate name in the header if set', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimatesFacade, 'selectedEstimate$').and.returnValue(of({ name: 'My selected estimate.' }));

    const testfixture = TestBed.createComponent(EstimateNameComponent);
    testfixture.detectChanges();

    const selectedEstimate: HTMLSpanElement = testfixture.nativeElement.querySelector("[data-test='selected-estimate-name']");
    expect(selectedEstimate.innerText.trim()).toBe('My selected estimate.');
  });

  it('should not display anything, if there is no currently selected estimate', () => {

    const estimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimatesFacade, 'selectedEstimate$').and.returnValue(EMPTY);

    const testfixture = TestBed.createComponent(EstimateNameComponent);
    testfixture.detectChanges();

    const selectedEstimate: HTMLSpanElement = testfixture.nativeElement.querySelector("[data-test='selected-estimate-name']");
    expect(selectedEstimate.innerText.trim()).toBe('');
  });
});
