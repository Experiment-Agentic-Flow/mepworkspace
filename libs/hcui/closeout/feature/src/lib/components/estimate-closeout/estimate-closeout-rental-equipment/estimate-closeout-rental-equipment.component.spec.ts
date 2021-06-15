import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateCloseoutRentalEquipmentComponent } from './estimate-closeout-rental-equipment.component';

describe('EstimateCloseoutRentalEquipmentComponent', () => {
  let component: EstimateCloseoutRentalEquipmentComponent;
  let fixture: ComponentFixture<EstimateCloseoutRentalEquipmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EstimateCloseoutRentalEquipmentComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
