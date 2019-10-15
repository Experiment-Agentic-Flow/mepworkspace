import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UnitsRowContainerComponent } from './units-row-container.component';

xdescribe('UnitsRowContainerComponent', () => {
  let component: UnitsRowContainerComponent;
  let fixture: ComponentFixture<UnitsRowContainerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UnitsRowContainerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UnitsRowContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
