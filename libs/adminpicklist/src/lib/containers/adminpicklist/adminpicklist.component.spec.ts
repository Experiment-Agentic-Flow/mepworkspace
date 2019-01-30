import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminpicklistComponent } from './adminpicklist.component';

describe('AdminpicklistComponent', () => {
  let component: AdminpicklistComponent;
  let fixture: ComponentFixture<AdminpicklistComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdminpicklistComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminpicklistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
