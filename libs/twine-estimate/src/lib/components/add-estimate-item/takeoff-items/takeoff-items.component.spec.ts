import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffItemsComponent } from './takeoff-items.component';

describe('TakeoffItemsComponent', () => {
  let component: TakeoffItemsComponent;
  let fixture: ComponentFixture<TakeoffItemsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffItemsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
