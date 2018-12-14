import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateNameComponent } from './estimate-name.component';
import { EstimatesFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';

describe('EstimateNameComponent', () => {
  let component: EstimateNameComponent;
  let fixture: ComponentFixture<EstimateNameComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EstimateNameComponent ],
      providers: [{ provide: EstimatesFacade, useFactory: () => ({ get selectedEstimates$() { return of(); } }) }]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateNameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the current estimate name in the header if set', () => {
    const estimatesFacade = TestBed.get(EstimatesFacade);
    spyOnProperty(estimatesFacade, 'selectedEstimates$').and.returnValue(of({ name: 'My selected estimate.' }));

    const fixture = TestBed.createComponent(EstimateNameComponent);
    fixture.detectChanges();
    
    const selectedEstimate: HTMLSpanElement = fixture.nativeElement.querySelector("[data-test='selected-estimate']");
    expect(selectedEstimate.innerText.trim()).toBe('My selected estimate.');
  });
  
  it('should not display anything if current estimate is null', () => {
    const estimatesFacade = TestBed.get(EstimatesFacade);
  
    const fixture = TestBed.createComponent(EstimateNameComponent);
    fixture.detectChanges();
  
    const selectedEstimate: HTMLSpanElement = fixture.nativeElement.querySelector("[data-test='selected-estimate']");
    expect(selectedEstimate.innerText.trim()).toBe('');
  });
});
