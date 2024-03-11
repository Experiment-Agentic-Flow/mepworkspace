/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PanelSystemComponent } from './panel-system.component';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('PanelSystemComponent', () => {
  let component: PanelSystemComponent;
  let fixture: ComponentFixture<PanelSystemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PanelSystemComponent],
      imports: [DxSelectBoxModule, DxTemplateModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(PanelSystemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit panel value changes', () => {
    // Arrange
    component.items = { PanelName: '', ProjectName: '' };
    const panelName = 'Test Panel';
    const projectName = 'Test Project';
    const expectedItems = { PanelName: panelName, ProjectName: projectName };
    const event = { value: { panelName, projectName } };
    const emitSpy = jest.spyOn(component.panelValueChanged, 'emit');
    // Act
    component.onPanelValueChanged(event);

    // Assert
    expect(component.items).toEqual(expectedItems);
    expect(component.addFittingMode).toBeFalsy();
    expect(emitSpy).toHaveBeenCalledWith(expectedItems);
  });

  
  it('should emit checked circuit', () => {
    // Arrange
    const mockEvent = { detail: true };
    const emitSpy = jest.spyOn(component.checkedCircuit, 'emit');
    // Act
    component.getUpdatedCircuit(mockEvent);

    // Assert
    expect(emitSpy).toHaveBeenCalledWith(mockEvent);
  });

  it('should close panel select box when clicked outside', () => {
    // Arrange
    const event = new MouseEvent('click');
    const panelBoxContainer = fixture.nativeElement.querySelector('.panel-box-container');
    const panelDxSelectBox = fixture.componentInstance.panelDxSelectBox;
    panelDxSelectBox.opened = true;
  
    // Act
    component.onPanelFrameDocumentClick(event);
  
    // Assert
    expect(panelDxSelectBox.opened).toBeFalsy();
  });
});
