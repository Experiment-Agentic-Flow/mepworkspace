/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApplyPanelDataComponent } from './apply-panel-data.component';
import { PanelDataService } from './panel-data.service';
import { of } from 'rxjs';
import { MockProvider } from 'ng-mocks';
import { DxPopupModule, DxScrollViewModule, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('ApplyPanelDataComponent', () => {
  let component: ApplyPanelDataComponent;
  let fixture: ComponentFixture<ApplyPanelDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ApplyPanelDataComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [DxTemplateModule, DxPopupModule,
        DxSelectBoxModule,
        DxScrollViewModule],
      providers: [MockProvider(PanelDataService, {
        getcircuitdata: () => of([{ project: "project1", panel: "panel1", circuitName: "circuit1", ischecked: false, id: 1 }]),

        getpaneldata: () => of([{ project: "project1", panel: "panel1", id: 1 }]),
        getprojectdata: () => of([{ project: "project1", id: 1 }]),

      })],

    }).compileComponents();

    fixture = TestBed.createComponent(ApplyPanelDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('Get paneldata service should call', () => {
    const spy = jest.spyOn(component.panelservice, 'getpaneldata');
    component.loadpaneldata();
    expect(spy).toBeCalled();
  });

  it('Get circuitdata service should call', () => {
    const spy = jest.spyOn(component.panelservice, 'getcircuitdata');
    component.loadcircuitdata();
    expect(spy).toBeCalled();
  });


  it('Should save data with update height', () => {
    component.savedata({ value: [] });
    expect(component.height).toBe(550);
  });

  it('Should get updated panel list', () => {
    const spy = jest.spyOn(component, 'getPanelData');
    component.onProjectValueChanged({ value: "project1" });
    expect(component.project).toBe("project1");

    expect(component.height).toBe(500);
    expect(spy).toBeCalledWith("project1");
  });

  it('Should get updated circuit list', () => {
    const spy = jest.spyOn(component, 'getCircuitData');
    component.project = "project1";
    component.panel = "panel1";
    component.onPanelValueChanged({ value: "panel1" });
    expect(spy).toBeCalledWith("project1", "panel1");
  });

  it('Should get panel data', () => {
    component.paneldata = [];
    component.getPanelData("project1");
    expect(component.paneldata).toContainEqual({ project: "project1", panel: "panel1", id: 1 });
  });

  it('Should get circuit data', () => {
    component.paneldata = [];
    component.getCircuitData("project1", "panel1");
    expect(component.circuitdata).toContainEqual({ project: "project1", panel: "panel1", circuitName: "circuit1", ischecked: false, id: 1 });
  });

  it('should close window', () => {
    component.closeWindow();
    expect(component.visible).toBeFalsy();
  });
});


