import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BreakpanelComponent } from './breakpanel.component';

describe('BreakpanelComponent', () => {
  let component: BreakpanelComponent;
  let fixture: ComponentFixture<BreakpanelComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BreakpanelComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BreakpanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
