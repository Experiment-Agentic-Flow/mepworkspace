import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewcostlibrariesComponent } from './viewcostlibraries.component';

xdescribe('ViewcostlibrariesComponent', () => {
  let component: ViewcostlibrariesComponent;
  let fixture: ComponentFixture<ViewcostlibrariesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ViewcostlibrariesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewcostlibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
