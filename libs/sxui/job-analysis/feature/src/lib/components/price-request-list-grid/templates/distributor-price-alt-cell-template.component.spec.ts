import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributorPriceAltCellTemplateComponent } from './distributor-price-alt-cell-template.component';
import { Directive, Input, provideZoneChangeDetection } from '@angular/core';

describe('PriceRequestListGridComponent', () => {
  let component: DistributorPriceAltCellTemplateComponent;
  let fixture: ComponentFixture<DistributorPriceAltCellTemplateComponent>;

  @Directive({
  selector: '[dxTemplate]',
  standalone: false
})
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DistributorPriceAltCellTemplateComponent, DxTemplateStubDirective ],
      providers: [
        provideZoneChangeDetection()
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DistributorPriceAltCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
