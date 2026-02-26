import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, ElementRef, provideZoneChangeDetection } from '@angular/core';
import { CounterButtonComponent } from './counter-button.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

describe('CounterButtonComponent', () => {
  let component: CounterButtonComponent;
  let fixture: ComponentFixture<CounterButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CounterButtonComponent],
      imports: [FormsModule, ReactiveFormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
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
    component.config.counter = 1;
    component.increment();
    expect(component.config.counter).toBe(2);
    expect(component.counterChange.emit).toHaveBeenCalledWith(2);
  });

  it('should decrement the counter', () => {
    jest.spyOn(component.counterChange, 'emit');
    component.config.counter = 3;
    component.decrement();
    expect(component.config.counter).toBe(2);
    expect(component.counterChange.emit).toHaveBeenCalledWith(2);
  });

  it('should not decrement the counter below 0', () => {
    jest.spyOn(component.counterChange, 'emit');
    component.config.counter = 0;
    component.decrement();
    expect(component.config.counter).toBe(0);
    expect(component.counterChange.emit).toHaveBeenCalledWith(0);
  });

  it('should toggle edit mode and focus on the input', () => {
    const inputElement = { focus: jest.fn(), select: jest.fn() };
    component.counterInput = { nativeElement: inputElement } as ElementRef;

    component.toggleEdit();

    expect(component.isEditing).toBe(true);
    setTimeout(() => {
      expect(component.counterInput.nativeElement.focus).toHaveBeenCalled();
      expect(component.counterInput.nativeElement.select).toHaveBeenCalled();
    }, 0);
  });

  it('should update counter on valid input change', () => {
    const event = { target: { value: '150' } } as any as Event;
    jest.spyOn(component.counterChange, 'emit');

    component.onCounterInputChange(event);

    expect(component.config.counter).toBe(150);
    expect(component.isEditing).toBe(false);
    expect(component.counterChange.emit).toHaveBeenCalledWith(150);
  });

  it('should not update counter on invalid input change', () => {
    const event = { target: { value: 'abc' } } as any as Event;
    const initialCounter = component.config.counter;

    component.onCounterInputChange(event);

    expect(component.config.counter).toBe(initialCounter);
  });

  it('should handle blur event and update the counter', () => {
    const event = { type: 'blur', target: { value: '250' } } as any as FocusEvent;
    jest.spyOn(component, 'onCounterInputChange');

    component.onBlurOrEnter(event);

    expect(component.onCounterInputChange).toHaveBeenCalledWith(event);
  });

  it('should handle Enter keydown and update the counter', () => {
    const event = { type: 'keydown', key: 'Enter', target: { value: '300' } } as any as KeyboardEvent;
    jest.spyOn(component, 'onCounterInputChange');

    component.onBlurOrEnter(event);

    expect(component.onCounterInputChange).toHaveBeenCalledWith(event);
  });

  it('should not update the counter on other keydown events', () => {
    const event = { type: 'keydown', key: 'Escape', target: { value: '350' } } as any as KeyboardEvent;
    jest.spyOn(component, 'onCounterInputChange');

    component.onBlurOrEnter(event);

    expect(component.onCounterInputChange).not.toHaveBeenCalled();
  });

  it('should remove non-numeric characters from input', () => {
    const event = { target: { value: '12a3b' } } as any;

    component.validateInput(event);

    expect(event.target.value).toBe('123');
  });

  describe('toggleEdit', () => {
    it('should set isEditing to true and focus the input element if counterInput exists', fakeAsync(() => {
      const counterInputSpy = { nativeElement: { focus: jest.fn(), select: jest.fn() } };
      component.counterInput = counterInputSpy as any;

      component.toggleEdit();

      tick();

      expect(component.isEditing).toBe(true);
      expect(counterInputSpy.nativeElement.focus).toHaveBeenCalled();
      expect(counterInputSpy.nativeElement.select).toHaveBeenCalled();
    }));

    it('should not call focus or select if counterInput is not available', fakeAsync(() => {
      component.counterInput = null;

      component.toggleEdit();

      tick();

      expect(component.isEditing).toBe(true);
    }));
  });
});
