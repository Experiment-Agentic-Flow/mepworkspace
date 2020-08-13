import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { QuickTakeoffComponent } from './quick-takeoff.component';

describe('QuickTakeoffComponent', () => {
  let component: QuickTakeoffComponent;
  let fixture: ComponentFixture<QuickTakeoffComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ QuickTakeoffComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(QuickTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
