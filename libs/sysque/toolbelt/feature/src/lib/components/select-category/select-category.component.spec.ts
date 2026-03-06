/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { SelectCategoryComponent } from './select-category.component';
import { SELECT_CATEGORY_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/select-category-facade-interface';
import { SysqueSelectBoxComponent } from '../../../../../../shared/ui/src/lib/components/sysque-select-box';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks';

describe('SelectCategoryComponent', () => {
  let component: SelectCategoryComponent;
  let fixture: ComponentFixture<SelectCategoryComponent>;
  const mockSelectCategoryFacade = {
    selectManageMode: jest.fn().mockReturnValue(of(false)),
    getElectricalState: jest.fn().mockReturnValue({ selectedCategory: 'Test Category' }),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SelectCategoryComponent, MockComponent(SysqueSelectBoxComponent)],
      imports: [CommonModule],
      providers: [
        { provide: SELECT_CATEGORY_FACADE_TOKEN, useValue: mockSelectCategoryFacade },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
    fixture = TestBed.createComponent(SelectCategoryComponent);
    component = fixture.componentInstance;
    component.placeholder = 'Categories';
    component.showClearButton = true;
    component.disabled = false;
    component.key = 'name';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit a value', () => {
    // Arrange
    const spy = jest.spyOn(component.valueChanged, 'emit');

    // Act
    component.onValueChanged(null);

    // Assert
    expect(spy).toHaveBeenLastCalledWith(null);
  });

  it('should set default values for component properties', () => {
    // Arrange
    const selectManageModeSpy = jest.spyOn(mockSelectCategoryFacade, 'selectManageMode').mockReturnValue(of(false));

    // Act
    component.ngOnInit();

    // Assert
    expect(selectManageModeSpy).toHaveBeenCalled();
    expect(component.disabled).toBe(false);
    expect(component.key).toBe('name');
    expect(component.showClearButton).toBe(true);
    expect(component.placeholder).toBe('Categories');
    expect(component.width).toBe('305px');
    expect(component.height).toBe('30px');
    expect(component.className).toBe('select-category-box');
    expect(mockSelectCategoryFacade.getElectricalState).toHaveBeenCalled();
    expect(component.systemState.selectedCategory).toBe('Test Category');
    expect(component.selectedCategory).toBe('Test Category');
  });

  it('should set the width for manage mode true for component properties', () => {
    // Arrange
    const selectManageModeSpy = jest.spyOn(mockSelectCategoryFacade, 'selectManageMode').mockReturnValue(of(true));

    // Act
    component.ngOnInit();

    // Assert
    expect(selectManageModeSpy).toHaveBeenCalled();
    expect(component.disabled).toBe(false);
    expect(component.key).toBe('name');
    expect(component.showClearButton).toBe(true);
    expect(component.placeholder).toBe('Categories');
    expect(component.width).toBe('472px');
    expect(component.height).toBe('30px');
    expect(component.className).toBe('select-category-box');
    expect(mockSelectCategoryFacade.getElectricalState).toHaveBeenCalled();
    expect(component.systemState.selectedCategory).toBe('Test Category');
    expect(component.selectedCategory).toBe('Test Category');
  });

  it('should emit a value when onValueChanged is called', () => {
    // Arrange
    const spy = jest.spyOn(component.valueChanged, 'emit');

    // Act
    component.onValueChanged('test');

    // Assert
    expect(spy).toHaveBeenCalledWith('test');
  });

  it('should unsubscribe from isManageMode$ when component is destroyed', () => {
    // Arrange
    const spy = jest.spyOn(component.isManageModeSubscription, 'unsubscribe');

    // Act
    component.ngOnDestroy();

    // Assert
    expect(spy).toHaveBeenCalled();
  });
});
