import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TicksheetTotalsComponent } from './ticksheet-totals.component';

describe('TicksheetTotalsComponent', () => {
  let component: TicksheetTotalsComponent;
  let fixture: ComponentFixture<TicksheetTotalsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TicksheetTotalsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TicksheetTotalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
