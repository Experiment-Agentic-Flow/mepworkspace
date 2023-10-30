/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApplyPanelDataComponent } from './apply-panel-data.component';
import { DxPopupModule, DxScrollViewModule, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { ApplyPanelDataState } from '../../../+state/panel-data-reducer';
import { InitializeCircuitData, InitializePanelData, InitializeProjectData } from '../../../+state/panel-data-actions';

const initialState: ApplyPanelDataState = {
  projectList: [],
  panelList: [],
  circuitList: [],
};

describe('ApplyPanelDataComponent', () => {
  let component: ApplyPanelDataComponent;
  let fixture: ComponentFixture<ApplyPanelDataComponent>;
  let store: Store<ApplyPanelDataState>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ApplyPanelDataComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [DxTemplateModule, DxPopupModule, DxSelectBoxModule, DxScrollViewModule],
      providers: [provideMockStore({ initialState })],
    }).compileComponents();
  });

  beforeEach(() => {
    store = TestBed.inject(Store);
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

  it('should dispatch InitializeProjectData on init', () => {
    jest.spyOn(store, 'dispatch');
    component.ngOnInit();
    expect(store.dispatch).toHaveBeenCalledWith(InitializeProjectData());
  });

  it('should dispatch InitializePanelData', () => {
    jest.spyOn(store, 'dispatch');
    component.onProjectValueChanged({ value: 'project1' });
    expect(store.dispatch).toHaveBeenCalledWith(InitializePanelData());
  });

  it('should dispatch InitializeCircuitData', () => {
    jest.spyOn(store, 'dispatch');
    component.onPanelValueChanged({ value: 'panel1' });
    expect(store.dispatch).toHaveBeenCalledWith(InitializeCircuitData());
  });

  it('Get paneldata service should call', () => {
    var spy= jest.spyOn(store, 'dispatch');
    component.getPanelData();
    expect(spy).toHaveBeenCalledWith( {"type": "[ApplyPanelData] InitializePanelData"});
  });

  it('Get paneldata service should call', () => {
    var spy= jest.spyOn(store, 'dispatch');
    component.getCircuitData();
    expect(spy).toHaveBeenCalledWith( {"type": "[ApplyPanelData] InitializeCircuitData"});
  });

  it('Should save data with update height', () => {
    component.savedata();
    expect(component.height).toBe(550);
  });

  // it('Should get updated panel list', () => {
  //   const spy = jest.spyOn(component, 'getPanelData');
  //   component.onProjectValueChanged({ value: "project1" });
  //   expect(component.project).toBe("project1");

  //   expect(component.height).toBe(500);
  //   expect(spy).toBeCalledWith("project1");
  // });

  // it('Should get updated circuit list', () => {
  //   const spy = jest.spyOn(component, 'getCircuitData');
  //   component.project = "project1";
  //   component.panel = "panel1";
  //   component.onPanelValueChanged({ value: "panel1" });
  //   expect(spy).toBeCalledWith("project1", "panel1");
  // });

  // it('Should get panel data', () => {
  //   component.paneldata = [];
  //   component.getPanelData("project1");
  //   expect(component.paneldata).toContainEqual({ project: "project1", panel: "panel1", id: 1 });
  // });

  // it('Should get circuit data', () => {
  //   component.paneldata = [];
  //   component.getCircuitData("project1", "panel1");
  //   expect(component.circuitdata).toContainEqual({ project: "project1", panel: "panel1", circuitName: "circuit1", ischecked: false, id: 1 });
  // });

  it('should close window', () => {
    component.closeWindow();
    expect(component.visible).toBeFalsy();
  });
});
