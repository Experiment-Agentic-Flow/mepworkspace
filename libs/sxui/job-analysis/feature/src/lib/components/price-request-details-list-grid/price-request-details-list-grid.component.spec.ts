import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PriceRequestDetailsListGridComponent } from './price-request-details-list-grid.component';

describe('PriceRequestDetailsListGridComponent', () => {
  let component: PriceRequestDetailsListGridComponent;
  let fixture: ComponentFixture<PriceRequestDetailsListGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PriceRequestDetailsListGridComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PriceRequestDetailsListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
