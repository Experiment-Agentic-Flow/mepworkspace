/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AddProjectParameterComponent, ProjectParameterVm } from './add-project-parameter.component';

describe('AddProjectParameterComponent', () => {
  let component: AddProjectParameterComponent;

  beforeEach(() => {
    component = new AddProjectParameterComponent();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have a parameterVm property', () => {
    expect(component['parameterVm']).toBeDefined();
  });

  it('should instantiate parameterVm as a ProjectParameterVm', () => {
    expect(component['parameterVm'] instanceof ProjectParameterVm).toBe(true);
  });

  it('should initialize mock data', () => {
    expect(component.categories.length).toBe(16);
    expect(component.disciplines.length).toBe(3);
    expect(component.parameterCategories.length).toBe(3);
    expect(component.parameterGroups.length).toBe(3);
    expect(component.groupings.length).toBe(3);
  });

  it('should update parameterVm when onParameterNameValueChange is called', () => {
    component.onParameterNameValueChange('test');
    expect(component['parameterVm'].parameterName).toBe('test');
  });

  it('should update parameterVm when onDisciplineValueChanged is called', () => {
    component.onDisciplineValueChanged({ value: 'Discipline1' });
    expect(component['parameterVm'].parameterDiscipline).toBe('Discipline1');
  });

  it('should update parameterVm when onParameterCategoryValueChanged is called', () => {
    component.onParameterCategoryValueChanged({ value: 'ParameterCategory1' });
    expect(component['parameterVm'].parameterCategory).toBe('ParameterCategory1');
  });

  it('should update parameterVm when onParameterGroupValueChanged is called', () => {
    component.onParameterGroupValueChanged({ value: 'ParameterGroup1' });
    expect(component['parameterVm'].parameterGroup).toBe('ParameterGroup1');
  });

  it('should update parameterVm when onGroupingValueChanged is called', () => {
    component.onGroupingValueChanged({ value: 'Grouping1' });
    expect(component['parameterVm'].grouping).toBe('Grouping1');
  });

  it('should update parameterVm when onCategoriesListSelectionChanged is called with added items', () => {
    component.onCategoriesListSelectionChanged({ addedItems: ['Category1'], removedItems: [] });
    expect(component['parameterVm'].categories).toContain('Category1');
  });

  it('should update parameterVm when onCategoriesListSelectionChanged is called with removed items', () => {
    component['parameterVm'].categories = ['Category1'];
    component.onCategoriesListSelectionChanged({ addedItems: [], removedItems: ['Category1'] });
    expect(component['parameterVm'].categories).not.toContain('Category1');
  });

  it('should not call updateAddedItems and updateRemovedItems if both addedItems and removedItems are empty', () => {
    const updateAddedItemsSpy = jest.spyOn(component as any, 'updateAddedItems');
    const updateRemovedItemsSpy = jest.spyOn(component as any, 'updateRemovedItems');

    component.onCategoriesListSelectionChanged({ addedItems: [], removedItems: [] });

    expect(updateAddedItemsSpy).not.toHaveBeenCalled();
    expect(updateRemovedItemsSpy).not.toHaveBeenCalled();
  });

  it('should not modify parameterVm.categories if removedItems is empty', () => {
    component['parameterVm'].categories = ['Category1', 'Category2'];
    component['updateRemovedItems']([]);
    expect(component['parameterVm'].categories).toEqual(['Category1', 'Category2']);
  });

  it('should remove items from parameterVm.categories that are in removedItems', () => {
    component['parameterVm'].categories = ['Category1', 'Category2', 'Category3'];
    component['updateRemovedItems'](['Category1', 'Category3']);
    expect(component['parameterVm'].categories).toEqual(['Category2']);
  });

  it('should not remove items from parameterVm.categories that are not in removedItems', () => {
    component['parameterVm'].categories = ['Category1', 'Category2', 'Category3'];
    component['updateRemovedItems'](['Category4']);
    expect(component['parameterVm'].categories).toEqual(['Category1', 'Category2', 'Category3']);
  });

  it('should not modify parameterVm.categories if removedItems is empty', () => {
    component['parameterVm'].categories = ['Category1', 'Category2'];
    component['updateRemovedItems']([]);
    expect(component['parameterVm'].categories).toEqual(['Category1', 'Category2']);
  });

  it('should not modify parameterVm.categories if addedItems is empty', () => {
    component['parameterVm'].categories = ['Category1', 'Category2'];
    component['updateAddedItems']([]);
    expect(component['parameterVm'].categories).toEqual(['Category1', 'Category2']);
  });

  it('should add items to parameterVm.categories that are in addedItems', () => {
    component['parameterVm'].categories = ['Category1', 'Category2'];
    component['updateAddedItems'](['Category3', 'Category4']);
    expect(component['parameterVm'].categories).toEqual(['Category1', 'Category2', 'Category3', 'Category4']);
  });

  it('should not add duplicate items to parameterVm.categories', () => {
    component['parameterVm'].categories = ['Category1', 'Category2'];
    component['updateAddedItems'](['Category2', 'Category3']);
    expect(component['parameterVm'].categories).toEqual(['Category1', 'Category2', 'Category3']);
  });

  it('should not modify parameterVm.categories if addedItems is empty', () => {
    component['parameterVm'].categories = ['Category1', 'Category2'];
    component['updateAddedItems']([]);
    expect(component['parameterVm'].categories).toEqual(['Category1', 'Category2']);
  });

  it('should update parameterVm when onParameterTypeValueChanged is called', () => {
    component.onParameterTypeValueChanged({ value: 'ParameterType1' });
    expect(component['parameterVm'].parameterType).toBe('ParameterType1');
  });
});
