import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CircuitFilterComponent } from './circuit-filter.component';

describe('CircuitFilterComponent', () => {
  let component: CircuitFilterComponent;
  let fixture: ComponentFixture<CircuitFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CircuitFilterComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
     

    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CircuitFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
