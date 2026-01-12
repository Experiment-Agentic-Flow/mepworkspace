/**
 * Filter Rule Group Component
 * Group of filter rules with logical operator (AND/OR) for smart query builder
 */

import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButton, ModusWcSelect } from '@trimble-oss/moduswebcomponents-angular';
import { FilterRuleComponent } from '../filter-rule/filter-rule.component';
import { 
  FilterRuleGroup, 
  FilterRule, 
  FilterProperty, 
  LogicalOperator,
  FilterOperator,
  PropertyType
} from '../filter.models';

@Component({
  selector: 'fabui-filter-rule-group',
  standalone: true,
  imports: [
    CommonModule, 
    ModusWcButton, 
    ModusWcSelect,
    FilterRuleComponent
  ],
  template: `
    <div class="filter-rule-group" [class.nested]="isNested()">
      <!-- Group Header -->
      <div class="group-header">
        <div class="group-operator">
          <select 
            class="operator-select"
            [value]="group().operator"
            (change)="onOperatorChange($event)">
            <option value="AND">Match ALL (AND)</option>
            <option value="OR">Match ANY (OR)</option>
          </select>
        </div>
        
        @if (isNested()) {
          <div class="group-actions">
            <modus-wc-button
              variant="icon"
              button-style="borderless"
              color="danger"
              size="sm"
              attr.title="Remove group"
              (buttonClick)="removeRequested.emit()">
              <i class="modus-icons">close</i>
            </modus-wc-button>
          </div>
        }
      </div>
      
      <!-- Rules -->
      <div class="group-rules">
        @for (rule of group().rules; track rule.id; let i = $index) {
          @if (i > 0) {
            <div class="logical-divider">
              <span class="divider-text">{{ group().operator }}</span>
            </div>
          }
          
          <fabui-filter-rule
            [rule]="rule"
            [availableProperties]="availableProperties()"
            (ruleChanged)="onRuleChanged(rule.id, $event)"
            (removeRequested)="onRuleRemoved(rule.id)">
          </fabui-filter-rule>
        }
        
        <!-- Nested Groups -->
        @for (nestedGroup of group().groups || []; track nestedGroup.id) {
          @if (group().rules.length > 0 || $index > 0) {
            <div class="logical-divider">
              <span class="divider-text">{{ group().operator }}</span>
            </div>
          }
          
          <fabui-filter-rule-group
            [group]="nestedGroup"
            [availableProperties]="availableProperties()"
            [isNested]="true"
            (groupChanged)="onNestedGroupChanged(nestedGroup.id, $event)"
            (removeRequested)="onNestedGroupRemoved(nestedGroup.id)">
          </fabui-filter-rule-group>
        }
      </div>
      
      <!-- Actions -->
      <div class="group-footer">
        <modus-wc-button
          variant="outlined"
          color="tertiary"
          size="sm"
          (buttonClick)="addRule()">
          <i class="modus-icons" style="margin-right: 0.25rem;">add</i>
          Add Rule
        </modus-wc-button>
        
        <modus-wc-button
          variant="outlined"
          color="tertiary"
          size="sm"
          (buttonClick)="addNestedGroup()">
          <i class="modus-icons" style="margin-right: 0.25rem;">add_circle</i>
          Add Group
        </modus-wc-button>
      </div>
    </div>
  `,
  styles: [`
    .filter-rule-group {
      padding: 1rem;
      background-color: #ffffff;
      border: 2px solid #e0e1e9;
      border-radius: 0.5rem;
      margin-bottom: 1rem;
    }
    
    .filter-rule-group.nested {
      background-color: #f9fafb;
      border: 1px solid #d1d5db;
      margin-left: 1.5rem;
      margin-bottom: 0.75rem;
    }
    
    .group-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1rem;
    }
    
    .group-operator {
      flex: 0 0 auto;
    }
    
    .operator-select {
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
      min-width: 180px;
      
      &:hover {
        border-color: #0063a3;
      }
      
      &:focus {
        outline: none;
        border-color: #0063a3;
        box-shadow: 0 0 0 2px rgba(0, 99, 163, 0.1);
      }
    }
    
    .group-actions {
      flex-shrink: 0;
    }
    
    .group-rules {
      margin-bottom: 1rem;
    }
    
    .logical-divider {
      display: flex;
      align-items: center;
      margin: 0.75rem 0;
    }
    
    .divider-text {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      background-color: #0063a3;
      color: white;
      font-size: 0.75rem;
      font-weight: 600;
      border-radius: 1rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .group-footer {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
    
    @media (max-width: 768px) {
      .filter-rule-group.nested {
        margin-left: 0.5rem;
      }
      
      .group-footer {
        flex-direction: column;
      }
      
      .group-footer modus-wc-button {
        width: 100%;
      }
    }
  `]
})
export class FilterRuleGroupComponent {
  // Inputs
  readonly group = input.required<FilterRuleGroup>();
  readonly availableProperties = input.required<FilterProperty[]>();
  readonly isNested = input<boolean>(false);
  
  // Outputs
  readonly groupChanged = output<Partial<FilterRuleGroup>>();
  readonly removeRequested = output<void>();
  
  /**
   * Handle operator change (AND/OR)
   */
  onOperatorChange(event: any): void {
    const value = this.extractValue(event);
    this.groupChanged.emit({
      operator: value as LogicalOperator
    });
  }
  
  /**
   * Add new rule to group
   */
  addRule(): void {
    const firstProperty = this.availableProperties()[0];
    if (!firstProperty) return;
    
    const newRule: FilterRule = {
      id: crypto.randomUUID(),
      property: firstProperty.key,
      operator: FilterOperator.EQUALS,
      value: undefined
    };
    
    const updatedRules = [...this.group().rules, newRule];
    this.groupChanged.emit({ rules: updatedRules });
  }
  
  /**
   * Handle rule changed
   */
  onRuleChanged(ruleId: string, changes: Partial<FilterRule>): void {
    const updatedRules = this.group().rules.map(rule =>
      rule.id === ruleId ? { ...rule, ...changes } : rule
    );
    this.groupChanged.emit({ rules: updatedRules });
  }
  
  /**
   * Handle rule removed
   */
  onRuleRemoved(ruleId: string): void {
    const updatedRules = this.group().rules.filter(rule => rule.id !== ruleId);
    this.groupChanged.emit({ rules: updatedRules });
  }
  
  /**
   * Add nested group
   */
  addNestedGroup(): void {
    const firstProperty = this.availableProperties()[0];
    if (!firstProperty) return;
    
    const newGroup: FilterRuleGroup = {
      id: crypto.randomUUID(),
      operator: LogicalOperator.AND,
      rules: [{
        id: crypto.randomUUID(),
        property: firstProperty.key,
        operator: FilterOperator.EQUALS,
        value: undefined
      }],
      groups: []
    };
    
    const currentGroups = this.group().groups || [];
    this.groupChanged.emit({ groups: [...currentGroups, newGroup] });
  }
  
  /**
   * Handle nested group changed
   */
  onNestedGroupChanged(groupId: string, changes: Partial<FilterRuleGroup>): void {
    const currentGroups = this.group().groups || [];
    const updatedGroups = currentGroups.map(g =>
      g.id === groupId ? { ...g, ...changes } : g
    );
    this.groupChanged.emit({ groups: updatedGroups });
  }
  
  /**
   * Handle nested group removed
   */
  onNestedGroupRemoved(groupId: string): void {
    const currentGroups = this.group().groups || [];
    const updatedGroups = currentGroups.filter(g => g.id !== groupId);
    this.groupChanged.emit({ groups: updatedGroups });
  }
  
  /**
   * Extract value from event
   */
  private extractValue(event: any): any {
    return typeof event === 'string' ? event : 
           (event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event);
  }
}
