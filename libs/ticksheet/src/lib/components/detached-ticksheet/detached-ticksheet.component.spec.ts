import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DetachedTicksheetComponent } from './detached-ticksheet.component';

describe('DetachedTicksheetComponent', () => {
  let component: DetachedTicksheetComponent;
  let fixture: ComponentFixture<DetachedTicksheetComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DetachedTicksheetComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DetachedTicksheetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
