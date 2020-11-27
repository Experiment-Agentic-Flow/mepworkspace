import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffItemDetailsComponent } from './takeoff-item-details.component';

describe('TakeoffItemDetailsComponent', () => {
  let component: TakeoffItemDetailsComponent;
  let fixture: ComponentFixture<TakeoffItemDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffItemDetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffItemDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
