import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffTicksheetComponent } from './takeoff-ticksheet.component';

describe('TakeoffTicksheetComponent', () => {
  let component: TakeoffTicksheetComponent;
  let fixture: ComponentFixture<TakeoffTicksheetComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffTicksheetComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
