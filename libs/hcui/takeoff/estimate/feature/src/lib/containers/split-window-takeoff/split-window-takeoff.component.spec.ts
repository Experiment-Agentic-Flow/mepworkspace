import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SplitWindowTakeoffComponent } from './split-window-takeoff.component';

describe('SplitWindowTakeoffComponent', () => {
  let component: SplitWindowTakeoffComponent;
  let fixture: ComponentFixture<SplitWindowTakeoffComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SplitWindowTakeoffComponent]
    });
    fixture = TestBed.createComponent(SplitWindowTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
