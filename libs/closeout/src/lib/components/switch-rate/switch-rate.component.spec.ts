import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SwitchRateComponent } from './switch-rate.component';

describe('SwitchRateComponent', () => {
  let component: SwitchRateComponent;
  let fixture: ComponentFixture<SwitchRateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SwitchRateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SwitchRateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
