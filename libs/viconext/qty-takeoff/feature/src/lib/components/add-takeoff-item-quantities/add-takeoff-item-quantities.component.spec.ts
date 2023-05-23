import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddTakeoffItemQuantitiesComponent } from './add-takeoff-item-quantities.component';

describe('AddTakeoffItemQuantitiesComponent', () => {
  let component: AddTakeoffItemQuantitiesComponent;
  let fixture: ComponentFixture<AddTakeoffItemQuantitiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddTakeoffItemQuantitiesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AddTakeoffItemQuantitiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
