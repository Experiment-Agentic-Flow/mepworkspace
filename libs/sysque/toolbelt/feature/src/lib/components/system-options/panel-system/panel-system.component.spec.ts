/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PanelSystemComponent } from './panel-system.component';
import { DxSelectBoxComponent } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SysqueCheckBoxContainerModule } from '../../../../../../../shared/ui/src/lib/components/sysque-check-box-container';
import { MockComponent } from 'ng-mocks';


describe('PanelSystemComponent', () => {
  let component: PanelSystemComponent;
  let fixture: ComponentFixture<PanelSystemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PanelSystemComponent, MockComponent(DxSelectBoxComponent)],
      imports: [CommonModule, SysqueCheckBoxContainerModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PanelSystemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call calculateMaxWidth on ngAfterViewInit', () => {
    // Arrange
    component.panelsList = [{ PanelName: 'Test Panel', ProjectName: 'Test Project' }];

    // Mock panelDxSelectBox.instance with element and getBoundingClientRect functions
    component.panelDxSelectBox = {
      instance: {
        element: jest.fn(() => ({
          getBoundingClientRect: jest.fn(() => ({
            width: 500,
          })),
        })),
      },
    } as any; // Cast as `any` to bypass strict type checks if necessary

    jest.spyOn(component, 'calculateMaxWidth');

    // Act: Trigger ngOnInit
    component.ngAfterViewInit();

    // Assert
    expect(component.calculateMaxWidth).toHaveBeenCalled();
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
