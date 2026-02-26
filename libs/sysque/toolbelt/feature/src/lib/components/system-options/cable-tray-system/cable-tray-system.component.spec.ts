/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableTraySystemComponent } from './cable-tray-system.component';
import { DxButtonComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { GlobalConstants } from '../../../constants/global-constants';
import {
  CABLE_TRAY_SYSTEM_FACADE_TOKEN,
  ICableTraySystemFacade,
} from '../../../../../../data-access/src/lib/domain/facades-models/cable-tray-system-facade-interface';
import { of } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MockComponent } from 'ng-mocks';

describe('CableTraySystemComponent', () => {
  let component: CableTraySystemComponent;
  let fixture: ComponentFixture<CableTraySystemComponent>;
  let facade: ICableTraySystemFacade;
  facade = {} as ICableTraySystemFacade;
  facade.getLocalStorage = jest.fn().mockReturnValue(of({}));
  facade.applyPanelDataLogic = jest.fn().mockReturnValue(of({}));
  const mockDxSelectBoxComponent = {
    instance: {
      option: jest.fn().mockReturnValue(true),
      reset: jest.fn(),
      close: jest.fn(),
    },
  } as unknown as DxSelectBoxComponent;
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableTraySystemComponent, MockComponent(DxSelectBoxComponent), MockComponent(DxButtonComponent)],
      imports: [CommonModule, FormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: CABLE_TRAY_SYSTEM_FACADE_TOKEN, useValue: facade },
        { provide: DxSelectBoxComponent, useValue: mockDxSelectBoxComponent },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CableTraySystemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit updateIsClearance event when onCableTraytValueChanged is called', () => {
    // Arrange
    const event = { detail: 'test value' };
    const emitSpy = jest.spyOn(component.updateIsClearance, 'emit');
    // Act
    component.onCableTrayValueChanged(event);

    // Assert
    expect(emitSpy).toHaveBeenCalledWith(event.detail);
  });

  it('should emit project value when onProjectValueChanged is called', () => {
    // Arrange
    const event = { value: 'test value' };
    const emitSpy = jest.spyOn(component.onProjectChanged, 'emit');
    const resetDropDownSpy = jest.spyOn(component, 'resetDropDown');
    component.wireFillSelectBox = mockDxSelectBoxComponent;

    // Act
    component.onProjectValueChanged(event);

    // Assert
    expect(emitSpy).toHaveBeenCalledWith(event.value);
    expect(resetDropDownSpy).toHaveBeenCalled();
  });

  it('should update selectedProject, selectedWireFill, disableApplyBtn and emit onProjectChanged event when onProjectValueChanged is called with a truthy value', () => {
    // Arrange
    const event = { value: 'test value' };
    const emitSpy = jest.spyOn(component.onProjectChanged, 'emit');
    component.wireFillSelectBox = mockDxSelectBoxComponent;
    component.selectedProject = '';
    component.selectedWireFill = 'test wire fill';
    component.disableApplyBtn = false;

    // Act
    component.onProjectValueChanged(event);

    // Assert
    expect(component.selectedProject).toEqual(event.value);
    expect(component.selectedWireFill).toEqual('');
    expect(component.disableApplyBtn).toBe(true);
    expect(emitSpy).toHaveBeenCalledWith(event.value);
  });

  it('should not update selectedProject, selectedWireFill, disableApplyBtn and emit onProjectChanged event when onProjectValueChanged is called with a falsy value', () => {
    // Arrange
    const event = { value: '' };
    component.selectedProject = 'test project';
    component.selectedWireFill = 'test wire fill';
    component.disableApplyBtn = true;
    const emitSpy = jest.spyOn(component.onProjectChanged, 'emit');

    // Act
    component.onProjectValueChanged(event);

    // Assert
    expect(component.selectedProject).toEqual('test project');
    expect(component.selectedWireFill).toEqual('test wire fill');
    expect(component.disableApplyBtn).toBe(true);
    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('should call reset, close and option methods of selectBox.instance when isDirty and isDropDownOpened are true', () => {
    // Arrange
    component.wireFillSelectBox = mockDxSelectBoxComponent;
    component.isProjectOpened = false;
    component.isWireFillOpened = false;
    jest.spyOn(component.wireFillSelectBox.instance, 'option');
    jest.spyOn(component.wireFillSelectBox.instance, 'reset');
    jest.spyOn(component.wireFillSelectBox.instance, 'close');
    // Act
    component.resetDropDown(component.wireFillSelectBox);

    // Assert
    expect(component.wireFillSelectBox.instance.option).toHaveBeenCalled();
    expect(component.wireFillSelectBox.instance.reset).toHaveBeenCalled();
    expect(component.wireFillSelectBox.instance.close).toHaveBeenCalled();
  });

  it('should emit the correct value when onWireFillSpecValueChanged is called', () => {
    // Arrange
    const event = { value: 'test value' };
    const emitSpy = jest.spyOn(component.onWireFillChanged, 'emit');
    // Act
    component.onWireFillSpecValueChanged(event);

    // Assert
    expect(emitSpy).toHaveBeenCalledWith('test value');
  });

  it('should update selectedWireFill and emit onWireFillChanged event when onWireFillSpecValueChanged is called with a valid value', () => {
    // Arrange
    const event = { value: 'test value' };
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage').mockReturnValue('true');
    const emitSpy = jest.spyOn(component.onWireFillChanged, 'emit');

    // Act
    component.onWireFillSpecValueChanged(event);

    // Assert
    expect(component.selectedWireFill).toEqual(event.value);
    expect(component.disableApplyBtn).toBe(false);
    expect(emitSpy).toHaveBeenCalledWith(event.value);
    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.ELEMENT_SELECTION_STATUS);
  });

  it('should not update selectedWireFill and disable apply button when onWireFillSpecValueChanged is called with an empty value', () => {
    // Arrange
    const event = { value: '' };
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage').mockReturnValue('true');
    const emitSpy = jest.spyOn(component.onWireFillChanged, 'emit');

    // Act
    component.onWireFillSpecValueChanged(event);

    // Assert
    expect(component.disableApplyBtn).toBe(true);
    expect(emitSpy).not.toHaveBeenCalled();
    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.ELEMENT_SELECTION_STATUS);
  });

  it('should not update selectedWireFill and disable apply button when onWireFillSpecValueChanged is called with a falsy value', () => {
    // Arrange
    const event = { value: null };
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage').mockReturnValue('true');
    const emitSpy = jest.spyOn(component.onWireFillChanged, 'emit');

    // Act
    component.onWireFillSpecValueChanged(event);

    // Assert
    expect(component.selectedWireFill).not.toEqual(event.value);
    expect(component.disableApplyBtn).toBe(true);
    expect(emitSpy).not.toHaveBeenCalled();
    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.ELEMENT_SELECTION_STATUS);
  });

  it('should emit numberBoxItemsChanged event with correct values', () => {
    // Arrange
    const event = { target: { value: 'test value' } };
    const textLabel = 'test label';
    const emitSpy = jest.spyOn(component.numberBoxItemsChanged, 'emit');
    // Act
    component.onFocusOutEvent(event, textLabel);

    // Assert
    expect(component.numberBoxItems).toEqual({ label: textLabel, value: event.target.value, isMetric: false });
    expect(emitSpy).toHaveBeenCalledWith(component.numberBoxItems);
  });

  it('should emit updateIsClearance event when onCableTraytValueChanged is calledaa', () => {
    // Arrange
    const event = { detail: 'test value' };
    const emitSpy = jest.spyOn(component.updateIsClearance, 'emit');
    // Act
    component.onCableTrayValueChanged(event);

    // Assert
    expect(emitSpy).toHaveBeenCalledWith(event.detail);
  });

  it('should close project select box and disable apply button when clicked outside project select box', () => {
    // Arrange
    const event = new MouseEvent('click');
    const projectBoxContainer = fixture.nativeElement.querySelector('.project-box-container');
    const projectSelectBox = fixture.componentInstance.projectSelectBox;
    projectSelectBox.opened = true;
    const resetProjectDropDownSpy = jest.spyOn(component, 'resetProjectDropDown');

    // Act
    component.onDocumentClick(event);

    // Assert
    expect(projectSelectBox.opened).toBe(false);
    expect(component.disableApplyBtn).toBe(true);
    expect(resetProjectDropDownSpy).toHaveBeenCalledWith(event);
  });

  it('should close wire fill select box and enable apply button when clicked outside wire fill select box', () => {
    // Arrange
    const event = new MouseEvent('click');
    const wireFillBoxContainer = fixture.nativeElement.querySelector('.wire-fill-box-container');
    const wireFillSelectBox = fixture.componentInstance.wireFillSelectBox;
    wireFillSelectBox.opened = true;
    component.selectedWireFill = 'test value';
    const resetWireFillDropDownSpy = jest.spyOn(component, 'resetWireFillDropDown');

    // Act
    component.onDocumentClick(event);

    // Assert
    expect(wireFillSelectBox.opened).toBe(false);
    expect(component.disableApplyBtn).toBe(false);
    expect(resetWireFillDropDownSpy).toHaveBeenCalledWith(event);
  });

  it('should close wire fill select box and enable apply button when clicked outside wire fill select box', () => {
    // Arrange
    const event = new MouseEvent('click');
    const wireFillBoxContainer = fixture.nativeElement.querySelector('.wire-fill-box-container');
    const wireFillSelectBox = fixture.componentInstance.wireFillSelectBox;
    wireFillSelectBox.opened = true;
    component.selectedWireFill = 'test value';

    // Act
    component.resetWireFillDropDown(event);

    // Assert
    expect(wireFillSelectBox.opened).toBe(false);
    expect(component.disableApplyBtn).toBe(false);
  });

  it('should close wire fill select box and enable apply button when clicked outside wire fill select box', () => {
    // Arrange
    const event = new MouseEvent('click');
    const wireFillBoxContainer = fixture.nativeElement.querySelector('.wire-fill-box-container');
    const wireFillSelectBox = fixture.componentInstance.wireFillSelectBox;
    wireFillSelectBox.opened = true;
    component.selectedWireFill = 'test value';

    // Act
    component.resetWireFillDropDown(event);

    // Assert
    expect(wireFillSelectBox.opened).toBe(false);
    expect(component.disableApplyBtn).toBe(false);
  });

  it('should enable apply button when ELEMENT_SELECTION_STATUS is set to true', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.ELEMENT_SELECTION_STATUS,
      newValue: 'true',
    });
    const enableApplyBtnSpy = jest.spyOn(component, 'enableApplyBtn');

    // Act
    component.storageEventListener(event);

    // Assert
    expect(enableApplyBtnSpy).toHaveBeenCalledWith(true);
  });

  it('should disable apply button and reset dropdowns when SELECTED_SYSTEM_NAME is set', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.SELECTED_SYSTEM_NAME,
      newValue: 'test value',
    });
    const resetDropDownSpy = jest.spyOn(component, 'resetDropDown');
    component.projectSelectBox = mockDxSelectBoxComponent;
    component.wireFillSelectBox = mockDxSelectBoxComponent;
    component.selectedWireFill = 'test value';
    component.disableApplyBtn = false;
    component.selectedProject = 'test value';

    // Act
    component.storageEventListener(event);

    // Assert
    expect(component.selectedWireFill).toEqual('');
    expect(component.disableApplyBtn).toBe(true);
    expect(component.selectedProject).toEqual('');
    expect(resetDropDownSpy).toHaveBeenCalledWith(component.projectSelectBox);
    expect(resetDropDownSpy).toHaveBeenCalledWith(component.wireFillSelectBox);
  });

  it('should enable apply button when enableApplyBtn is called with true value and selectedProject and selectedWireFill are truthy', () => {
    // Arrange
    component.selectedProject = 'test project';
    component.selectedWireFill = 'test wire fill';

    // Act
    component.enableApplyBtn(true);

    // Assert
    expect(component.disableApplyBtn).toBe(false);
  });

  it('should disable apply button when enableApplyBtn is called with true value but selectedProject is falsy', () => {
    // Arrange
    component.selectedProject = '';

    // Act
    component.enableApplyBtn(true);

    // Assert
    expect(component.disableApplyBtn).toBe(true);
  });

  it('should disable apply button when enableApplyBtn is called with true value but selectedWireFill is falsy', () => {
    // Arrange
    component.selectedWireFill = '';

    // Act
    component.enableApplyBtn(true);

    // Assert
    expect(component.disableApplyBtn).toBe(true);
  });

  it('should disable apply button when enableApplyBtn is called with false value', () => {
    // Act
    component.enableApplyBtn(false);

    // Assert
    expect(component.disableApplyBtn).toBe(true);
  });

  it('should apply wire fill spec when applySelection is called', () => {
    // Arrange
    const checkBoxConfigs = [];
    const selectedProjectName = 'test project';
    const selectedPanelName = '';
    const selectedCircuitLists = [];
    const selectedSystemName = 'test system';
    const selectedCategory = 'test category';
    const selectedWireFillSpec = '';
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage').mockReturnValue(component.dockedState);
    const applyPanelDataLogicSpy = jest.spyOn(facade, 'applyPanelDataLogic');
    component.dockedState.projectName = selectedProjectName;
    component.dockedState.selectedSystem = selectedSystemName;
    component.dockedState.selectedCategory = selectedCategory;
    component.dockedState.checkBoxConfigs = checkBoxConfigs;
    // Act
    component.applySelection();

    // Assert
    expect(component.selectedItem).toEqual({
      selectedProjectName,
      selectedPanelName,
      selectedCircuitLists,
      selectedSystemName,
      selectedCategory,
      selectedWireFillSpec,
    });
    expect(applyPanelDataLogicSpy).toHaveBeenCalledWith(component.selectedItem, true);
  });
});
