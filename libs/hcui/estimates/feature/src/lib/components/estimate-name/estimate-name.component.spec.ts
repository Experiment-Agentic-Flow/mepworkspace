import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateNameComponent } from './estimate-name.component';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { of, empty } from 'rxjs';

describe('EstimateNameComponent', () => {

  beforeEach(async(() => {
    const estimateFacadeStub = { 
      get selectedEstimates$() { return; } 
    };

    TestBed.configureTestingModule({
      declarations: [ EstimateNameComponent ],
      providers: [{ provide: EstimatesFacade, useFactory: () => estimateFacadeStub }]
    })
    .compileComponents();
  }));

  it('should create', () => {
    const estimatesFacade = TestBed.get(EstimatesFacade);
    spyOnProperty(estimatesFacade, 'selectedEstimates$').and.returnValue(empty()); 

    const testfixture = TestBed.createComponent(EstimateNameComponent);
    const subject = testfixture.componentInstance;
    
    expect(subject).toBeTruthy();
  });

  it('should display the current estimate name in the header if set', () => {
    const estimatesFacade = TestBed.get(EstimatesFacade);
    spyOnProperty(estimatesFacade, 'selectedEstimates$').and.returnValue(of({ name: 'My selected estimate.' }));

    const testfixture = TestBed.createComponent(EstimateNameComponent);
    testfixture.detectChanges();
    
    const selectedEstimate: HTMLSpanElement = testfixture.nativeElement.querySelector("[data-test='selected-estimate-name']");
    expect(selectedEstimate.innerText.trim()).toBe('My selected estimate.');
  });
  
  it('should not display anything, if there is no currently selected estimate', () => {
  
    const estimatesFacade = TestBed.get(EstimatesFacade);
    spyOnProperty(estimatesFacade, 'selectedEstimates$').and.returnValue(empty());

    const testfixture = TestBed.createComponent(EstimateNameComponent);
    testfixture.detectChanges();
  
    const selectedEstimate: HTMLSpanElement = testfixture.nativeElement.querySelector("[data-test='selected-estimate-name']");
    expect(selectedEstimate.innerText.trim()).toBe('');
  });
});
