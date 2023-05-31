import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { PressureClassesComponent } from './pressure-classes.component';
import { CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';

describe('PressureClassesComponent', () => {
  let component: PressureClassesComponent;
  let fixture: ComponentFixture<PressureClassesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [PressureClassesComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PressureClassesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

});
