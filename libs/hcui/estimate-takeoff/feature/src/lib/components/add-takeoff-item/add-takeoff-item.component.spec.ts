import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddTakeoffItemComponent } from './add-takeoff-item.component';

describe('AddTakeoffItemComponent', () => {
  let component: AddTakeoffItemComponent;
  let fixture: ComponentFixture<AddTakeoffItemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddTakeoffItemComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddTakeoffItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
