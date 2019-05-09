import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BreakglobalComponent } from './breakglobal.component';

describe('BreakglobalComponent', () => {
  let component: BreakglobalComponent;
  let fixture: ComponentFixture<BreakglobalComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BreakglobalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BreakglobalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
