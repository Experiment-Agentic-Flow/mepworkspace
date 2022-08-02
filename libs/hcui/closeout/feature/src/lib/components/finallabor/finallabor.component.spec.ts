import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FinallaborComponent } from './finallabor.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Component, Input } from '@angular/core';
import { Observable } from 'rxjs';
import { LaborPricingModel } from '@hcworkspace/hcui/closeout/data-access';

describe('FinallaborComponent', () => {
  let component: FinallaborComponent;
  let fixture: ComponentFixture<FinallaborComponent>;

  @Component({ template: '', selector: 'mep-finallaborcalculator' })
  class FinallaborcalculatorMockComponent {
    @Input() currencySymbol$: Observable<string>;
    @Input() laborPricingModel: LaborPricingModel;
    @Input() isV2Estimate:boolean;
  }

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, HttpClientTestingModule],
      declarations: [ FinallaborComponent, FinallaborcalculatorMockComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinallaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit on onLaborChanged', () => {
    let laborSpy = spyOn(component.laborChanged, 'emit');
    component.onLaborChanged(null);
    expect(laborSpy).toHaveBeenCalledWith(null);
  });
});
