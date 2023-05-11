import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributorPriceAltCellTemplateComponent } from './distributor-price-alt-cell-template.component';

describe('PriceRequestListGridComponent', () => {
  let component: DistributorPriceAltCellTemplateComponent;
  let fixture: ComponentFixture<DistributorPriceAltCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DistributorPriceAltCellTemplateComponent ]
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
