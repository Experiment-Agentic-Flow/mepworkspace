/**
 * Filter Rule Component
 * Individual filter rule for smart query builder
 */

import { Component, input, output, computed, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  ModusWcButton, 
  ModusWcSelect, 
  ModusWcTextInput,
  ModusWcNumberInput 
} from '@trimble-oss/moduswebcomponents-angular';
import { 
  FilterRule, 
  FilterProperty, 
  FilterOperator,
  PropertyType,
  OPERATOR_LABELS,
  OPERATORS_BY_TYPE,
  OPERATORS_WITHOUT_VALUE,
  OPERATORS_WITH_TWO_VALUES
} from '../filter.models';

@Component({
  selector: 'fabui-filter-rule',
  standalone: true,
  imports: [
    CommonModule, 
    ModusWcButton, 
    ModusWcSelect, 
    ModusWcTextInput,
    ModusWcNumberInput
  ],
  template: `
    <div class="filter-rule">
      <!-- Property Selector -->
      <div class="rule-field property-field">
        <select
          class="rule-select"
          [value]="rule().property"
          (change)="onPropertyChange($event)">
          @for (prop of availableProperties(); track prop.key) {
            <option [value]="prop.key">{{ prop.label }}</option>
          }
        </select>
      </div>
      
      <!-- Operator Selector -->
      <div class="rule-field operator-field">
        <select
          class="rule-select"
          [value]="rule().operator"
          (change)="onOperatorChange($event)">
          @for (op of availableOperators(); track op) {
            <option [value]="op">{{ getOperatorLabel(op) }}</option>
          }
        </select>
      </div>
      
      <!-- Value Input (dynamic based on property type and operator) -->
      @if (!isOperatorWithoutValue()) {
        <div class="rule-field value-field">
          @switch (selectedPropertyType()) {
            @case ('string') {
              <modus-wc-text-input
                size="sm"
                placeholder="Enter value..."
                [value]="rule().value || ''"
                (valueChange)="onValueChange($event)">
              </modus-wc-text-input>
            }
            @case ('number') {
              <modus-wc-number-input
                size="sm"
                placeholder="Enter number..."
                [value]="rule().value || ''"
                (valueChange)="onValueChange($event)">
              </modus-wc-number-input>
            }
            @case ('enum') {
              @if (isMultiSelectOperator()) {
                <!-- Multi-select for IN/NOT_IN operators -->
                <select
                  class="rule-select"
                  multiple
                  [value]="getMultiSelectValue()"
                  (change)="onValueChange($event)">
                  @for (val of selectedPropertyValues(); track val) {
                    <option [value]="val">{{ val }}</option>
                  }
                </select>
              } @else {
                <!-- Single select -->
                <select
                  class="rule-select"
                  [value]="rule().value || ''"
                  (change)="onValueChange($event)">
                  @for (val of selectedPropertyValues(); track val) {
                    <option [value]="val">{{ val }}</option>
                  }
                </select>
              }
            }
            @case ('boolean') {
              <!-- Boolean doesn't need value input (IS_TRUE/IS_FALSE) -->
            }
          }
        </div>
        
        <!-- Second value for BETWEEN operator -->
        @if (needsSecondValue()) {
          <div class="rule-field value-field">
            <modus-wc-number-input
              size="sm"
              placeholder="To..."
              [value]="rule().value2 || ''"
              (valueChange)="onValue2Change($event)">
            </modus-wc-number-input>
          </div>
        }
      }
      
      <!-- Remove Button -->
      <div class="rule-actions">
        <modus-wc-button
          variant="icon"
          button-style="borderless"
          color="danger"
          size="sm"
          attr.title="Remove rule"
          (buttonClick)="removeRequested.emit()">
          <i class="modus-icons">close</i>
        </modus-wc-button>
      </div>
    </div>
  `,
  styles: [`
    .filter-rule {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem;
      background-color: #f9fafb;
      border: 1px solid #e0e1e9;
      border-radius: 0.375rem;
      margin-bottom: 0.5rem;
    }
    
    .rule-field {
      flex: 1;
      min-width: 0;
    }
    
    .property-field {
      flex: 1.5;
    }
    
    .operator-field {
      flex: 1.5;
    }
    
    .value-field {
      flex: 2;
    }
    
    .rule-actions {
      flex-shrink: 0;
    }
    
    .rule-select {
      width: 100%;
      padding: 0.375rem 2rem 0.375rem 0.75rem;
      font-size: 0.875rem;
      font-family: inherit;
      border: 1px solid #d1d5db;
      border-radius: 0.25rem;
      background-color: white;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%236a6e79' d='M6 8L2 4h8z'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 0.5rem center;
      background-size: 12px;
      appearance: none;
      cursor: pointer;
      
      &:hover {
        border-color: #0063a3;
      }
      
      &:focus {
        outline: none;
        border-color: #0063a3;
        box-shadow: 0 0 0 2px rgba(0, 99, 163, 0.1);
      }
    }
    
    @media (max-width: 768px) {
      .filter-rule {
        flex-wrap: wrap;
      }
      
      .rule-field {
        min-width: calc(50% - 0.25rem);
      }
      
      .value-field {
        min-width: 100%;
      }
    }
  `]
})
export class FilterRuleComponent {
  // Inputs
  readonly rule = input.required<FilterRule>();
  readonly availableProperties = input.required<FilterProperty[]>();
  
  // Outputs
  readonly ruleChanged = output<Partial<FilterRule>>();
  readonly removeRequested = output<void>();
  
  // Computed: Selected property
  selectedProperty = computed(() => {
    return this.availableProperties().find(p => p.key === this.rule().property);
  });
  
  // Computed: Property type
  selectedPropertyType = computed(() => {
    return this.selectedProperty()?.type || PropertyType.STRING;
  });
  
  // Computed: Available operators for selected property
  availableOperators = computed(() => {
    const type = this.selectedPropertyType();
    return OPERATORS_BY_TYPE[type] || [];
  });
  
  // Computed: Property values (for enum types)
  selectedPropertyValues = computed(() => {
    return this.selectedProperty()?.values || [];
  });
  
  /**
   * Get operator label
   */
  getOperatorLabel(operator: FilterOperator): string {
    return OPERATOR_LABELS[operator] || operator;
  }
  
  /**
   * Check if operator doesn't need value input
   */
  isOperatorWithoutValue(): boolean {
    return OPERATORS_WITHOUT_VALUE.includes(this.rule().operator);
  }
  
  /**
   * Check if operator needs second value
   */
  needsSecondValue(): boolean {
    return OPERATORS_WITH_TWO_VALUES.includes(this.rule().operator);
  }
  
  /**
   * Check if operator is multi-select (IN/NOT_IN)
   */
  isMultiSelectOperator(): boolean {
    return this.rule().operator === FilterOperator.IN || 
           this.rule().operator === FilterOperator.NOT_IN;
  }
  
  /**
   * Get multi-select value (array or empty string)
   */
  getMultiSelectValue(): string {
    const value = this.rule().value;
    if (Array.isArray(value)) {
      return value.join(',');
    }
    return '';
  }
  
  /**
   * Handle property change
   */
  onPropertyChange(event: any): void {
    const value = this.extractValue(event);
    const newProperty = this.availableProperties().find(p => p.key === value);
    
    if (!newProperty) return;
    
    // Get default operator for new property type
    const defaultOperator = OPERATORS_BY_TYPE[newProperty.type]?.[0] || FilterOperator.EQUALS;
    
    this.ruleChanged.emit({
      property: value,
      operator: defaultOperator,
      value: undefined, // Reset value when property changes
      value2: undefined
    });
  }
  
  /**
   * Handle operator change
   */
  onOperatorChange(event: any): void {
    const value = this.extractValue(event);
    this.ruleChanged.emit({
      operator: value as FilterOperator
    });
  }
  
  /**
   * Handle value change
   */
  onValueChange(event: any): void {
    let value = this.extractValue(event);
    
    // Handle multi-select (IN/NOT_IN)
    if (this.isMultiSelectOperator() && typeof value === 'string') {
      value = value.split(',').filter(v => v.trim());
    }
    
    this.ruleChanged.emit({ value });
  }
  
  /**
   * Handle second value change (for BETWEEN)
   */
  onValue2Change(event: any): void {
    const value = this.extractValue(event);
    this.ruleChanged.emit({ value2: value });
  }
  
  /**
   * Extract value from event
   */
  private extractValue(event: any): any {
    return typeof event === 'string' ? event : 
           (event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event);
  }
}
