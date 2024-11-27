import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FinalmaterialComponent } from './finalmaterial.component';
import { Component, Input } from '@angular/core';
import { Observable } from 'rxjs';
import { MaterialPricingModel } from '@hcworkspace/hcui/closeout/data-access';

describe('FinalmaterialComponent', () => {
  let component: FinalmaterialComponent;
  let fixture: ComponentFixture<FinalmaterialComponent>;

  @Component({ template: '', selector: 'mep-finalmaterialcalculator' })
  class FinalmaterialcalculatorMockComponent {
    @Input() currencySymbol$: Observable<string>;
    @Input() materialPricingModel: MaterialPricingModel;
  }

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [FinalmaterialComponent, FinalmaterialcalculatorMockComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinalmaterialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit on onMaterialChanged', () => {
    let materialSpy = jest.spyOn(component.materialChanged, 'emit');
    component.onMaterialChanged(null);
    expect(materialSpy).toHaveBeenCalledWith(null);
  });
});
