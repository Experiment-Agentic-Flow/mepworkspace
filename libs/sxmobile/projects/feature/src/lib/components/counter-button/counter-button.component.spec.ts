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
    component.config.counter = 100;
    component.increment();
    expect(component.config.counter).toBe(200);
    expect(component.counterChange.emit).toHaveBeenCalledWith(200);
  });

  it('should decrement the counter', () => {
    jest.spyOn(component.counterChange, 'emit');
    component.config.counter = 300;
    component.decrement();
    expect(component.config.counter).toBe(200);
    expect(component.counterChange.emit).toHaveBeenCalledWith(200);
  });

  it('should not decrement the counter below 0', () => {
    jest.spyOn(component.counterChange, 'emit');
    component.config.counter = 0;
    component.decrement();
    expect(component.config.counter).toBe(0);
    expect(component.counterChange.emit).toHaveBeenCalledWith(0);
  });
});
