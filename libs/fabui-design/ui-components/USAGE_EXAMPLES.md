# Usage Examples

## Basic Usage

### Button

```typescript
import { ModusWcButton } from '@hcworkspace/fabui-design/ui-components';

@Component({
  imports: [ModusWcButton],
  template: `
    <modus-wc-button color="primary" variant="fill" size="md" (buttonClick)="onClick()">
      Click Me
    </modus-wc-button>
    
    <modus-wc-button color="secondary" variant="outlined" size="sm" [disabled]="true">
      Disabled
    </modus-wc-button>
    
    <modus-wc-button color="danger" variant="text" iconOnly="true" ariaLabel="Delete">
      <i class="modus-icons">delete</i>
    </modus-wc-button>
  `
})
export class MyComponent {
  onClick() {
    console.log('Button clicked!');
  }
}
```

### Text Input with Reactive Forms

```typescript
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModusWcTextInput } from '@hcworkspace/fabui-design/ui-components';

@Component({
  imports: [ReactiveFormsModule, ModusWcTextInput],
  template: `
    <form [formGroup]="form">
      <modus-wc-text-input
        formControlName="email"
        label="Email"
        placeholder="Enter your email"
        [required]="true"
        helperText="We'll never share your email"
        errorText="{{ form.get('email')?.hasError('required') ? 'Email is required' : '' }}">
      </modus-wc-text-input>
      
      <modus-wc-text-input
        formControlName="search"
        placeholder="Search..."
        [includeSearchIcon]="true"
        size="md">
      </modus-wc-text-input>
    </form>
  `
})
export class MyComponent {
  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    search: ['']
  });
  
  constructor(private fb: FormBuilder) {}
}
```

### Select Dropdown

```typescript
import { ModusWcSelect } from '@hcworkspace/fabui-design/ui-components';
import { SelectOption } from '@hcworkspace/fabui-design/ui-components';

@Component({
  imports: [ModusWcSelect],
  template: `
    <modus-wc-select
      [options]="options"
      [value]="selectedValue"
      (valueChange)="onValueChange($event)"
      label="Choose option"
      placeholder="Select an option"
      size="md">
    </modus-wc-select>
  `
})
export class MyComponent {
  options: SelectOption[] = [
    { value: '1', label: 'Option 1' },
    { value: '2', label: 'Option 2' },
    { value: '3', label: 'Option 3', disabled: true }
  ];
  
  selectedValue = '1';
  
  onValueChange(event: CustomEvent) {
    this.selectedValue = event.detail.value;
  }
}
```

### Switch Toggle

```typescript
import { ModusWcSwitch } from '@hcworkspace/fabui-design/ui-components';

@Component({
  imports: [ModusWcSwitch],
  template: `
    <modus-wc-switch
      [checked]="isEnabled"
      (switchClick)="onToggle($event)"
      ariaLabel="Enable notifications">
    </modus-wc-switch>
  `
})
export class MyComponent {
  isEnabled = false;
  
  onToggle(event: CustomEvent) {
    this.isEnabled = event.detail.checked;
  }
}
```

### Checkbox

```typescript
import { ModusWcCheckbox } from '@hcworkspace/fabui-design/ui-components';

@Component({
  imports: [ModusWcCheckbox],
  template: `
    <modus-wc-checkbox
      label="I agree to the terms"
      [checked]="agreed"
      (checkboxClick)="onCheckboxChange($event)"
      size="md">
    </modus-wc-checkbox>
    
    <modus-wc-checkbox
      label="Select all"
      [indeterminate]="isIndeterminate"
      [checked]="allSelected"
      (checkboxClick)="onSelectAll($event)">
    </modus-wc-checkbox>
  `
})
export class MyComponent {
  agreed = false;
  allSelected = false;
  isIndeterminate = false;
  
  onCheckboxChange(event: CustomEvent) {
    this.agreed = event.detail.checked;
  }
  
  onSelectAll(event: CustomEvent) {
    this.allSelected = event.detail.checked;
    this.isIndeterminate = false;
  }
}
```

### Radio Group

```typescript
import { ModusWcRadio } from '@hcworkspace/fabui-design/ui-components';

@Component({
  imports: [ModusWcRadio],
  template: `
    <modus-wc-radio
      name="choice"
      value="option1"
      [checked]="selectedValue === 'option1'"
      (radioClick)="onRadioChange($event)"
      label="Option 1">
    </modus-wc-radio>
    
    <modus-wc-radio
      name="choice"
      value="option2"
      [checked]="selectedValue === 'option2'"
      (radioClick)="onRadioChange($event)"
      label="Option 2">
    </modus-wc-radio>
  `
})
export class MyComponent {
  selectedValue = 'option1';
  
  onRadioChange(event: CustomEvent) {
    this.selectedValue = event.detail.value;
  }
}
```

### Number Input

```typescript
import { ModusWcNumberInput } from '@hcworkspace/fabui-design/ui-components';

@Component({
  imports: [ModusWcNumberInput],
  template: `
    <modus-wc-number-input
      [value]="quantity"
      [min]="0"
      [max]="100"
      [step]="1"
      label="Quantity"
      helperText="Enter a number between 0 and 100"
      (valueChange)="onQuantityChange($event)"
      size="md">
    </modus-wc-number-input>
  `
})
export class MyComponent {
  quantity = 10;
  
  onQuantityChange(event: CustomEvent) {
    this.quantity = event.detail.value;
  }
}
```

## Migration from Modus 2.0

### Step 1: Update Imports

```typescript
import { ModusWcButton } from '@hcworkspace/fabui-design/ui-components';
```

### Step 2: No Template Changes Needed

The HTML templates remain exactly the same:

```html
<!-- Works with both Modus 2.0 and custom components -->
<modus-wc-button color="primary" (buttonClick)="onClick()">
  Click Me
</modus-wc-button>
```

### Step 3: Use formControlName Directly

```typescript
// Before (Modus 2.0 - requires bridge pattern)
<modus-wc-text-input
  [value]="form.get('name')?.value"
  (valueChange)="form.get('name')?.setValue($event.detail.value)">
</modus-wc-text-input>

// After (Custom components - direct support)
<modus-wc-text-input formControlName="name"></modus-wc-text-input>
```

## Component API Reference

All components match Modus 2.0 API exactly. See individual component files for detailed documentation:
- `src/lib/components/button/button.component.ts`
- `src/lib/components/text-input/text-input.component.ts`
- `src/lib/components/select/select.component.ts`
- `src/lib/components/switch/switch.component.ts`
- `src/lib/components/textarea/textarea.component.ts`
- `src/lib/components/checkbox/checkbox.component.ts`
- `src/lib/components/radio/radio.component.ts`
- `src/lib/components/number-input/number-input.component.ts`
