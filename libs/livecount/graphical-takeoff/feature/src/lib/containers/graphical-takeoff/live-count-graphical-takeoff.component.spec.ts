import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LiveCountGraphicalTakeoffComponent } from './live-count-graphical-takeoff.component';

describe('LiveCountGraphicalTakeoffComponent', () => {
  let component: LiveCountGraphicalTakeoffComponent;
  let fixture: ComponentFixture<LiveCountGraphicalTakeoffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LiveCountGraphicalTakeoffComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
