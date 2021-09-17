import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectedObjectBarComponent } from './selected-object-bar.component';
import { EditObjectComponent } from '../edit-object/edit-object.component';
import { AutoCountComponent } from '../auto-count/auto-count.component';
import { EditStyleComponent } from '../edit-object/edit-style/edit-style.component';
import { EditTakeoffComponent } from '../edit-object/edit-takeoff/edit-takeoff.component';
import { EditTextComponent } from '../edit-object/edit-text/edit-text.component';
import { FormsModule } from '@angular/forms';
import { DxColorBoxModule, DxSelectBoxModule, DxTextBoxModule } from 'devextreme-angular';
import { CANVAS_OBJECT_TYPE, CANVAS_OBJECT_GROUP_TYPE, CANVAS_INPUT } from '@hcworkspace/data-models/estimate-models';

describe('SelectedObjectComponent', () => {
  let component: SelectedObjectBarComponent;
  let fixture: ComponentFixture<SelectedObjectBarComponent>;

  const mockSelectedEditableObject = {
    targetObject:
      {
        type: CANVAS_OBJECT_TYPE.line,
        id: 'mockconnectedLineId1',
        groupId: 'mockconnectedgroupid1',
        styleId: 'mockStyle1',
        layerId: 'mockLayer1',
        groupType: CANVAS_OBJECT_GROUP_TYPE.connectedLine,
        baseFill: '#000000',
        baseStroke: '#000001',
        baseVertexStroke: '#000002',
        baseStrokeDashArray: null,
        takeoffId: 'mocktakeoffId1',
        takeoffItem: 'mockTakeoffItem',
        counted: true
      }
  };

  const mockSelectedSearchBox = {
    targetObject:
      {
        type: CANVAS_OBJECT_TYPE.rect,
        id: 'mocksearchboxId1',
        groupId: 'mocksearchboxgroupid1',
        styleId: 'mockStyle1',
        layerId: 'mockLayer1',
        groupType: CANVAS_OBJECT_GROUP_TYPE.searchBox
      }
  };

  const mockCalibrationObject = {
    targetObject:
      {
        type: CANVAS_OBJECT_TYPE.amorphousVertex,
        id: 'mockcalibrationId1',
        groupId: 'mockcalibrationgroupid1',
        styleId: 'mockStyle1',
        layerId: 'mockLayer1',
        groupType: CANVAS_OBJECT_GROUP_TYPE.calibrationLine
      }
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [
        SelectedObjectBarComponent,
        EditObjectComponent,
        AutoCountComponent,
        EditStyleComponent,
        EditTakeoffComponent,
        EditTextComponent
      ],
      imports: [FormsModule, DxColorBoxModule, DxSelectBoxModule, DxTextBoxModule]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectedObjectBarComponent);
    component = fixture.componentInstance;

    spyOn(component, 'readObject').and.callThrough();
    spyOn(component.selectedObjectEvent, 'emit');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not display if no object is selected', () => {
    expect(component.display).toBeFalsy();
    expect(component.inputType).toBeFalsy();
  });

  it('should parse an editable object and show the object editor', () => {
    component.readObject(mockSelectedEditableObject);
    expect(component.inputType).toBe(CANVAS_INPUT.edit);
  });

  it('should parse a search object and show the search editor', () => {
    component.readObject(mockSelectedSearchBox);
    expect(component.inputType).toBe(CANVAS_INPUT.search);
  });

  it('should parse a calibration object and not show any editors', () => {
    component.readObject(mockCalibrationObject);
    expect(component.inputType).toBe(CANVAS_INPUT.notSelectable);
    expect(component.display).toBeFalsy();
  });

  it('should show an error message if object group type not found', () => {
    component.readObject({targetObject: {groupType:'mycustomgroup'}});
    expect(component.error).toBe('selected object handler not found');
  });

  it('should read the selection on changes', () => {
    component.selection = { targetObject: {groupType: CANVAS_OBJECT_GROUP_TYPE.connectedLine}  };
    component.ngOnChanges();
    fixture.detectChanges();
    expect(component.readObject).toHaveBeenCalled();
    expect(component.inputType).toBe(CANVAS_INPUT.edit);
  });

  it('should emit an event on properties changed', () => {
    component.onPropertiesChanged({});
    expect(component.selectedObjectEvent.emit).toHaveBeenCalled();
  });

  it('should emit an event on drawing searched and hide the component', () => {
    component.onDrawingSearched({});
    expect(component.selectedObjectEvent.emit).toHaveBeenCalled();
    expect(component.display).toBeFalsy();
  });

});
