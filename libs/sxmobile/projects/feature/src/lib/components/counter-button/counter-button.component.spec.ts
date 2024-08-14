import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CounterButtonComponent } from "./counter-button.component";

describe('CounterButtonComponent', () => {
  let component: CounterButtonComponent;
  let fixture: ComponentFixture<CounterButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CounterButtonComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(CounterButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should increment the counter', () => {
    jest.spyOn(component.counterChange, 'emit');
    component.counter = 1;
    component.increment();
    expect(component.counter).toBe(2);
    expect(component.counterChange.emit).toHaveBeenCalledWith(2);
  });

  it('should decrement the counter', () => {
    jest.spyOn(component.counterChange, 'emit');
    component.counter = 3;
    component.decrement();
    expect(component.counter).toBe(2);
    expect(component.counterChange.emit).toHaveBeenCalledWith(2);
  });

  it('should not decrement the counter below 1', () => {
    jest.spyOn(component.counterChange, 'emit');
    component.counter = 1;
    component.decrement();
    expect(component.counter).toBe(1);
    expect(component.counterChange.emit).not.toHaveBeenCalled();
  });
});
