import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemsFromTakeoffComponent } from './items-from-takeoff.component';

describe('ItemsFromTakeoffComponent', () => {
  let component: ItemsFromTakeoffComponent;
  let fixture: ComponentFixture<ItemsFromTakeoffComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ItemsFromTakeoffComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemsFromTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
