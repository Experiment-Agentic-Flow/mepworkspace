import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { EditObjectComponent } from './edit-object.component';
import { EditStyleComponent } from './edit-style/edit-style.component';
import { EditTextComponent } from './edit-text/edit-text.component';
import { EditTakeoffComponent } from './edit-takeoff/edit-takeoff.component';
import { DxColorBoxModule, DxTextBoxModule, DxSelectBoxModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';
import { CANVAS_OBJECT_TYPE, CANVAS_OBJECT_GROUP_TYPE, CanvasObject } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ToolsService } from '../../services/tools.service';
import { AnnotationObjectInfo } from '@hcworkspace/shared/annotations/util';

describe('EditObjectComponent', () => {
  let component: EditObjectComponent;
  let fixture: ComponentFixture<EditObjectComponent>;

  const mockConnectedLine = {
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
    counted: true,
    adder: 0,
    elevation: 0,
    length: 100,
    isIsometric: false
  };

  const mockStickyNote = {
    type: CANVAS_OBJECT_TYPE.rect,
    id: 'mocksticky1',
    groupId: 'mockstickygroupid1',
    styleId: 'mockStyle1',
    layerId: 'mockLayer1',
    groupType: CANVAS_OBJECT_GROUP_TYPE.stickyNote,
    baseFill: '#000000',
    baseStroke: '#000001',
    baseVertexStroke: '#000002',
    baseStrokeDashArray: null,
    text: 'mocktext1',
    fontSize: '12px',
    fontFamily: 'wingdings'
  };

  const mockCircle = {
    type: CANVAS_OBJECT_TYPE.circle,
    id: 'mockcircle1',
    groupId: 'mockcirclegroupid1',
    styleId: 'mockStyle1',
    layerId: 'mockLayer1',
    groupType: CANVAS_OBJECT_GROUP_TYPE.circle,
    baseFill: '#000000',
    baseStroke: '#000001',
    baseVertexStroke: '#000002',
    baseStrokeDashArray: null,
    strokeWidth: 7
  };

  const annotationObjectInfo: Partial<AnnotationObjectInfo> = {
    isTakeoffType: () => false,
  };

  const toolsService: Partial<ToolsService> =  {
    buildSimpleCommand: () => undefined,
    getStyleEditableObjectTypes: () => [],
    getTextEditableObjectTypes: () => [],
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [
        EditObjectComponent,
        EditStyleComponent,
        EditTextComponent,
        EditTakeoffComponent
      ],
      imports: [DxColorBoxModule, FormsModule, DxTextBoxModule, DxSelectBoxModule, HttpClientModule, TranslocoTestingModule],
      providers:[
        { provide: AnnotationObjectInfo, useFactory: () => annotationObjectInfo },
        { provide: ToolsService, useFactory: () => toolsService },
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditObjectComponent);
    component = fixture.componentInstance;
    spyOn(component.propertiesChangedEvent, 'emit');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not display if no object is selected', () => {
    expect(component.showStyleEditor).toBeFalsy();
    expect(component.showTakeoffEditor).toBeFalsy();
    expect(component.showTextEditor).toBeFalsy();
  });

  describe('parseObject()', ()=>{
    it('should parse a style editable object and show the style editor', () => {
      // TODO: test via the onChanges?

      spyOn(toolsService, 'getStyleEditableObjectTypes').and.callFake(() => [mockCircle.groupType]);

      component.parseObject(mockCircle);

      expect(component.showStyleEditor).toBeTruthy();
      expect(component.styleProperties.styleId).toBe('mockStyle1');
      expect(component.styleProperties.baseStroke).toBe('#000001');
      expect(component.styleProperties.baseVertexStroke).toBe('#000002');
      expect(component.styleProperties.baseFill).toBe('#000000');
      expect(component.styleProperties.baseStrokeDashArray).toBe(null);
      expect(component.styleProperties.strokeWidth).toBe(7);
    });
  
    it('should parse a takeoff editable object and show the takeoff editor', () => {
      spyOn(annotationObjectInfo, 'isTakeoffType').and.callFake(() => true);

      component.parseObject(mockConnectedLine);

      expect(component.showTakeoffEditor).toBeTruthy();
      expect(component.takeoffProperties.takeoffId).toBe('mocktakeoffId1');
      expect(component.takeoffProperties.takeoffItem).toBe('mockTakeoffItem');
      expect(component.takeoffProperties.counted).toBeTruthy();
      expect(component.takeoffProperties.adder).toBe(0);
      expect(component.takeoffProperties.elevation).toBe(0);
      expect(component.takeoffProperties.length).toBe(100);
      expect(component.takeoffProperties.isIsometric).toBeFalsy();
    });

    it('should parse a text editable object and show the text editor', () => {
      spyOn(toolsService, 'getTextEditableObjectTypes').and.callFake(() => [mockStickyNote.groupType]);

      component.parseObject(mockStickyNote);

      expect(component.showTextEditor).toBeTruthy();
      expect(component.textProperties.text).toBe('mocktext1');
      expect(component.textProperties.fontSize).toBe('12px');
      expect(component.textProperties.fontFamily).toBe('wingdings');
    });
  });

  it('should emit a properties change event onStyleChanged', () => {
    component.selection = {targetObject: mockCircle};
    component.parseObject(mockCircle);
    component.onStyleChanged(component.styleProperties);
    expect(component.propertiesChangedEvent.emit).toHaveBeenCalled();
  })

  it('should emit a properties change event onTextChanged', () => {
    component.selection = {targetObject: mockStickyNote};
    component.parseObject(mockStickyNote);
    component.onTextChanged(component.textProperties);
    expect(component.propertiesChangedEvent.emit).toHaveBeenCalled();
  })

  it('should emit a properties change event onTakeoffChanged', () => {
    component.selection = {targetObject: mockConnectedLine};
    component.parseObject(mockConnectedLine);
    component.onTakeoffChanged(component.takeoffProperties);
    expect(component.propertiesChangedEvent.emit).toHaveBeenCalled();
  })

  it('ngOnChanges() should call parseObject if selection.targetObject is truthy', () => {
    const parseSpy = spyOn(component, "parseObject");
    component.selection = { targetObject: {} };
    component.ngOnChanges();
    expect(parseSpy).toHaveBeenCalled();
  });

  it('ngOnChanges() should not call parseObject if selection.targetObject is falsy', () => {
    const parseSpy = spyOn(component, "parseObject");
    component.selection = { };
    component.ngOnChanges();
    expect(parseSpy).not.toHaveBeenCalled();
  });

  it('ngOnInit() should call parseObject if selection.targetObject is truthy', () => {
    const parseSpy = spyOn(component, "parseObject");
    component.selection = { targetObject: {} };
    component.ngOnInit();
    expect(parseSpy).toHaveBeenCalled();
  });

  it('ngOnInit() should not call parseObject if selection.targetObject is falsy', () => {
    const parseSpy = spyOn(component, "parseObject");
    component.selection = { };
    component.ngOnInit();
    expect(parseSpy).not.toHaveBeenCalled();
  });


  describe('readStyleProperties()', ()=>{
    it('should return style properties using style ID', () => {
      const fakeObj:CanvasObject = { type: CANVAS_OBJECT_TYPE.line, id: "aaa", styleId: "bbb" }
      const result = component.readStyleProperties(fakeObj);
      expect(result.objectId).toEqual("aaa");
      expect(result.styleId).toEqual("bbb");
    });

    it('should return style properties setting the styleId to empty string if styleId is null', () => {
      const fakeObj:CanvasObject = { type: CANVAS_OBJECT_TYPE.line, id: "aaa", styleId: null }
      const result = component.readStyleProperties(fakeObj);
      expect(result.objectId).toEqual("aaa");
      expect(result.styleId).toEqual("");
    });
  });

  describe('readTakeoffProperties()', ()=>{
    it('should return takeoff properties using takeoff item', () => {
      const fakeObj:CanvasObject = { type: CANVAS_OBJECT_TYPE.line, id: "42", takeoffItem: "ASDF" }
      const result = component.readTakeoffProperties(fakeObj);
      expect(result.targetId).toEqual("42");
      expect(result.takeoffItem).toEqual("ASDF");
    });

    it('should return takeoff properties using default takeoff item if takeOffItem is undefined', () => {
      const fakeObj:CanvasObject = { type: CANVAS_OBJECT_TYPE.line, id: "42", takeoffItem: undefined }
      const result = component.readTakeoffProperties(fakeObj);
      expect(result.targetId).toEqual("42");
      expect(result.takeoffItem).toEqual( { id: "", name: "none" } );
    });
  });
});
