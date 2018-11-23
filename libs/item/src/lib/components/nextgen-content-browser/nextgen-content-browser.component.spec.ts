import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NextgenContentBrowserComponent } from './nextgen-content-browser.component';

describe('NextgenContentBrowserComponent', () => {
  let component: NextgenContentBrowserComponent;
  let fixture: ComponentFixture<NextgenContentBrowserComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ NextgenContentBrowserComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NextgenContentBrowserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
