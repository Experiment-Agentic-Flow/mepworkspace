import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffItemQuantityComponent } from './takeoff-item-quantity.component';

describe('TakeoffItemQuantityComponent', () => {
  let component: TakeoffItemQuantityComponent;
  let fixture: ComponentFixture<TakeoffItemQuantityComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffItemQuantityComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffItemQuantityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
