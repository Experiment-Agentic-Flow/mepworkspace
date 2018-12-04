import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TicksheetComponent } from './ticksheet.component';

describe('TicksheetComponent', () => {
  let component: TicksheetComponent;
  let fixture: ComponentFixture<TicksheetComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TicksheetComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TicksheetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
