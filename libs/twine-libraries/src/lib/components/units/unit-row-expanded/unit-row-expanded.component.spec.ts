import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UnitRowExpandedComponent } from './unit-row-expanded.component';

xdescribe('UnitsRowExpandedComponent', () => {
  let component: UnitRowExpandedComponent;
  let fixture: ComponentFixture<UnitRowExpandedComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UnitRowExpandedComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UnitRowExpandedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
