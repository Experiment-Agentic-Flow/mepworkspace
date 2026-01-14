import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { ModusWcTextInputComponent } from './text-input.component';

describe('ModusWcTextInputComponent', () => {
  let component: ModusWcTextInputComponent;
  let fixture: ComponentFixture<ModusWcTextInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcTextInputComponent, ReactiveFormsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcTextInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should implement ControlValueAccessor', () => {
    const testValue = 'test value';
    component.writeValue(testValue);
    expect(component.internalValue()).toBe(testValue);
  });

  it('should emit valueChange on input', () => {
    spyOn(component.valueChange, 'emit');
    const input = fixture.nativeElement.querySelector('input');
    input.value = 'new value';
    input.dispatchEvent(new Event('input'));
    expect(component.valueChange.emit).toHaveBeenCalled();
  });

  it('should show error text when provided', () => {
    component.errorText.set('Error message');
    fixture.detectChanges();
    const error = fixture.nativeElement.querySelector('.modus-text-input-error');
    expect(error).toBeTruthy();
    expect(error.textContent).toContain('Error message');
  });
});
