/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApplyPanelDataComponent } from './apply-panel-data.component';
import { DxPopupModule, DxScrollViewModule, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { PANEL_DATA_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/panel-data-facade';
import { TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { of } from 'rxjs';

describe('ApplyPanelDataComponent', () => {
  let component: ApplyPanelDataComponent;
  let fixture: ComponentFixture<ApplyPanelDataComponent>;
  const mockPanelDataFacade = {
    initializeProjectData: jest.fn(),
    getPanelData: jest.fn(),
    getCircuitData: jest.fn()
  }
  const mockToolbeltFacade = {
    showWindow: jest.fn()
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ApplyPanelDataComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [DxTemplateModule, DxPopupModule, DxSelectBoxModule, DxScrollViewModule],
      providers: [
        { provide: PANEL_DATA_FACADE_TOKEN, useValue: mockPanelDataFacade },
        {provide: TOOLBELT_FACADE_TOKEN, useValue: mockToolbeltFacade}]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ApplyPanelDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call showWindow method of toolbeltFacade on initialization', () => {
    const spy = jest.spyOn(mockToolbeltFacade, 'showWindow');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });
  
  it('should dispatch InitializeProjectData on init', () => {
    const mockData = [{ project: "project1", id: 1 }];
    const spy = jest.spyOn(mockPanelDataFacade, 'initializeProjectData').mockReturnValue(of(mockData));
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch InitializePanelData', () => {
    const mockData = [{ project: "project1", panel: "panel1", id: 1 }]
    const spy = jest.spyOn(mockPanelDataFacade, 'getPanelData').mockReturnValue(of(mockData));
    component.onProjectValueChanged({ value: 'project1' });
    expect(spy).toHaveBeenCalledWith('project1');
  });

  it('should dispatch InitializeCircuitData', () => {
    component.project = 'project1';
    const mockData = [{ project: "project1", panel: "panel1", circuitName: "circuit1", isChecked: false, id: 1 }]
    const spy = jest.spyOn(mockPanelDataFacade, 'getCircuitData').mockReturnValue(of(mockData));
    component.onPanelValueChanged({ value: 'panel1' });
    expect(spy).toHaveBeenCalledWith('project1', 'panel1');
  });

  it('Should save data with update height', () => {
    component.saveData();
    expect(component.height).toBe(490);
  });

  it('should close window', () => {
    component.closeWindow();
    expect(component.visible).toBeFalsy();
  });
});
