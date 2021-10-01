import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffCreateCustomItemComponent } from './takeoff-create-custom-item.component';

describe('TakeoffCreateCustomItemComponent', () => {
  let component: TakeoffCreateCustomItemComponent;
  let fixture: ComponentFixture<TakeoffCreateCustomItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TakeoffCreateCustomItemComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
