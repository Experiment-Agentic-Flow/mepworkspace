/**
 * Filter Query Service
 * Evaluates filter queries against 3D model elements
 */

import { Injectable } from '@angular/core';
import { ViewerElementInfo } from '@hcworkspace/fabui/shared/data-access';
import {
  SmartFilterQuery,
  FilterRuleGroup,
  FilterRule,
  FilterOperator,
  LogicalOperator,
  AppliedFilters,
} from './filter.models';

@Injectable({ providedIn: 'root' })
export class FilterQueryService {
  
  /**
   * Evaluate a smart query against model elements
   */
  evaluateSmartQuery(
    query: SmartFilterQuery,
    elements: ViewerElementInfo[]
  ): ViewerElementInfo[] {
    return elements.filter(element => 
      this.evaluateRuleGroup(query.rootGroup, element)
    );
  }
  
  /**
   * Evaluate simple filters against model elements
   */
  evaluateSimpleFilters(
    filters: AppliedFilters,
    elements: ViewerElementInfo[]
  ): ViewerElementInfo[] {
    return elements.filter(element => {
      // AND logic between filter groups
      for (const [filterKey, selectedValues] of Object.entries(filters)) {
        if (selectedValues.length === 0) continue;
        
        const elementValue = this.getPropertyValue(element, filterKey);
        
        // OR logic within a filter group
        const matchesAnyValue = selectedValues.some(value => 
          this.compareValues(elementValue, value, FilterOperator.EQUALS)
        );
        
        if (!matchesAnyValue) {
          return false; // Element doesn't match this filter group
        }
      }
      
      return true; // Element matches all filter groups
    });
  }
  
  /**
   * Evaluate a rule group (recursive for nested groups)
   */
  private evaluateRuleGroup(
    group: FilterRuleGroup,
    element: ViewerElementInfo
  ): boolean {
    const ruleResults = group.rules.map(rule => 
      this.evaluateRule(rule, element)
    );
    
    const nestedGroupResults = (group.groups || []).map(nestedGroup =>
      this.evaluateRuleGroup(nestedGroup, element)
    );
    
    const allResults = [...ruleResults, ...nestedGroupResults];
    
    // Handle empty groups
    if (allResults.length === 0) {
      return true;
    }
    
    // Apply logical operator
    if (group.operator === LogicalOperator.AND) {
      return allResults.every(result => result);
    } else {
      return allResults.some(result => result);
    }
  }
  
  /**
   * Evaluate a single rule
   */
  private evaluateRule(
    rule: FilterRule,
    element: ViewerElementInfo
  ): boolean {
    const propertyValue = this.getPropertyValue(element, rule.property);
    
    return this.compareValues(propertyValue, rule.value, rule.operator, rule.value2);
  }
  
  /**
   * Compare values based on operator
   */
  private compareValues(
    propertyValue: any,
    ruleValue: any,
    operator: FilterOperator,
    ruleValue2?: any
  ): boolean {
    switch (operator) {
      case FilterOperator.EQUALS:
        return this.normalizeValue(propertyValue) === this.normalizeValue(ruleValue);
      
      case FilterOperator.NOT_EQUALS:
        return this.normalizeValue(propertyValue) !== this.normalizeValue(ruleValue);
      
      case FilterOperator.CONTAINS:
        return String(propertyValue || '').toLowerCase().includes(
          String(ruleValue || '').toLowerCase()
        );
      
      case FilterOperator.NOT_CONTAINS:
        return !String(propertyValue || '').toLowerCase().includes(
          String(ruleValue || '').toLowerCase()
        );
      
      case FilterOperator.STARTS_WITH:
        return String(propertyValue || '').toLowerCase().startsWith(
          String(ruleValue || '').toLowerCase()
        );
      
      case FilterOperator.ENDS_WITH:
        return String(propertyValue || '').toLowerCase().endsWith(
          String(ruleValue || '').toLowerCase()
        );
      
      case FilterOperator.GREATER_THAN:
        return this.toNumber(propertyValue) > this.toNumber(ruleValue);
      
      case FilterOperator.GREATER_THAN_OR_EQUAL:
        return this.toNumber(propertyValue) >= this.toNumber(ruleValue);
      
      case FilterOperator.LESS_THAN:
        return this.toNumber(propertyValue) < this.toNumber(ruleValue);
      
      case FilterOperator.LESS_THAN_OR_EQUAL:
        return this.toNumber(propertyValue) <= this.toNumber(ruleValue);
      
      case FilterOperator.BETWEEN:
        const numValue = this.toNumber(propertyValue);
        return numValue >= this.toNumber(ruleValue) && 
               numValue <= this.toNumber(ruleValue2);
      
      case FilterOperator.IN:
        return Array.isArray(ruleValue) && 
               ruleValue.some(v => this.normalizeValue(v) === this.normalizeValue(propertyValue));
      
      case FilterOperator.NOT_IN:
        return Array.isArray(ruleValue) && 
               !ruleValue.some(v => this.normalizeValue(v) === this.normalizeValue(propertyValue));
      
      case FilterOperator.IS_EMPTY:
        return !propertyValue || propertyValue === '' || 
               (Array.isArray(propertyValue) && propertyValue.length === 0);
      
      case FilterOperator.IS_NOT_EMPTY:
        return !!propertyValue && propertyValue !== '' && 
               (!Array.isArray(propertyValue) || propertyValue.length > 0);
      
      case FilterOperator.IS_TRUE:
        return propertyValue === true || propertyValue === 'true' || propertyValue === 1;
      
      case FilterOperator.IS_FALSE:
        return propertyValue === false || propertyValue === 'false' || propertyValue === 0;
      
      default:
        return false;
    }
  }
  
  /**
   * Extract property value from element
   */
  private getPropertyValue(
    element: ViewerElementInfo,
    propertyKey: string
  ): any {
    // Handle special cases for direct element properties
    switch (propertyKey) {
      case 'id':
        return element.id;
      case 'externalId':
        return element.externalId;
      case 'modelId':
        return element.modelId;
      case 'type':
        return element.type;
      case 'domain':
        return element.domain;
    }
    
    // Check properties object
    if (element.properties?.[propertyKey] !== undefined) {
      return element.properties[propertyKey];
    }
    
    // Check nested properties (e.g., 'properties.material')
    const keys = propertyKey.split('.');
    let value: any = element;
    for (const key of keys) {
      value = value?.[key];
      if (value === undefined) break;
    }
    
    return value;
  }
  
  /**
   * Normalize value for comparison (handle case, trim, etc.)
   */
  private normalizeValue(value: any): any {
    if (typeof value === 'string') {
      return value.trim().toLowerCase();
    }
    return value;
  }
  
  /**
   * Convert value to number safely
   */
  private toNumber(value: any): number {
    if (typeof value === 'number') {
      return value;
    }
    const num = parseFloat(String(value));
    return isNaN(num) ? 0 : num;
  }
  
  /**
   * Get count of elements matching a smart query
   */
  getSmartQueryMatchCount(
    query: SmartFilterQuery,
    elements: ViewerElementInfo[]
  ): number {
    return this.evaluateSmartQuery(query, elements).length;
  }
  
  /**
   * Get count of elements matching simple filters
   */
  getSimpleFiltersMatchCount(
    filters: AppliedFilters,
    elements: ViewerElementInfo[]
  ): number {
    return this.evaluateSimpleFilters(filters, elements).length;
  }
}
