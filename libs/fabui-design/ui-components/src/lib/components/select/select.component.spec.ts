import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { ModusWcSelectComponent } from './select.component';
import { SelectOption } from '../../interfaces/component-interfaces';

describe('ModusWcSelectComponent', () => {
  let component: ModusWcSelectComponent;
  let fixture: ComponentFixture<ModusWcSelectComponent>;

  const mockOptions: SelectOption[] = [
    { value: '1', label: 'Option 1' },
    { value: '2', label: 'Option 2' },
    { value: '3', label: 'Option 3' }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcSelectComponent, ReactiveFormsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcSelectComponent);
    component = fixture.componentInstance;
    component.options.set(mockOptions);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should implement ControlValueAccessor', () => {
    component.writeValue('1');
    expect(component.selectedValue()).toBe('1');
  });

  it('should toggle dropdown on click', () => {
    expect(component.isOpen()).toBe(false);
    const button = fixture.nativeElement.querySelector('.modus-select-button');
    button.click();
    expect(component.isOpen()).toBe(true);
  });

  it('should select option and emit valueChange', () => {
    spyOn(component.valueChange, 'emit');
    component.isOpen.set(true);
    fixture.detectChanges();
    const option = fixture.nativeElement.querySelector('.modus-select-option');
    option.click();
    expect(component.selectedValue()).toBe('1');
    expect(component.valueChange.emit).toHaveBeenCalled();
  });
});
