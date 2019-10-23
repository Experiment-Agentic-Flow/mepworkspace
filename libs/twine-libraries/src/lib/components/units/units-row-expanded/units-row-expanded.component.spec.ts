import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UnitsRowExpandedComponent } from './units-row-expanded.component';

xdescribe('UnitsRowExpandedComponent', () => {
  let component: UnitsRowExpandedComponent;
  let fixture: ComponentFixture<UnitsRowExpandedComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UnitsRowExpandedComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UnitsRowExpandedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
