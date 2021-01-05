import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ContextMenuComponent } from './context-menu.component';
import { FormsModule } from '@angular/forms';

import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('ContextMenuComponent', () => {
  let component: ContextMenuComponent;
  let fixture: ComponentFixture<ContextMenuComponent>;

  beforeEach(async(() => {

    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog(op, msg) {}
    }

    TestBed.configureTestingModule({
      declarations: [ ContextMenuComponent ],
      imports:[FormsModule, HttpClientTestingModule, TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: LogsFacade, useFactory: () => logsFacade}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContextMenuComponent);
    component = fixture.componentInstance;
    spyOn(component.contextMenuEvent, 'emit');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should readContext of an active connectedRun and set the activeRunTemplate', ()=>{
    let contextInfo={runType:'connectedLine', activeRun: true, objects: ['myobj1', 'myobj2']};
    let tools=[{name:'mytool1'}, {name:'mytool2'}];
    component.readContext(contextInfo, tools);
    expect(component.supportsAddToRun).toBeTruthy();
    expect(component.activeTemplate).toBe('runActiveTemplate');

  })

  it('should readContext of an existing connectedRun and set the takeoffSelectedTemplate', ()=>{
    let contextInfo={runType:'connectedLine', activeRun: false, objects: ['myobj1', 'myobj2', 'myobj3']};
    let tools=[{name:'mytool1'}, {name:'mytool2'}];
    component.readContext(contextInfo, tools);
    expect(component.supportsAddToRun).toBeTruthy();
    expect(component.activeTemplate).toBe('takeoffSelectedTemplate');

  })

  it('should readContext of an empty canvas click and set the canvasToolsTemplate', ()=>{
    let contextInfo={runType:'', activeRun: false, objects: null};
    let tools=[{name:'mytool1'}, {name:'mytool2'}];
    component.readContext(contextInfo, tools);
    expect(component.supportsAddToRun).toBeFalsy();
    expect(component.activeTemplate).toBe('canvasToolsTemplate');

  })

  it('should emit a contextMenuEvent when a tool is activated', ()=>{
    component.activateTool({name: 'mockTool'}, null);
    expect(component.contextMenuEvent.emit).toHaveBeenCalled();
    expect(component.display).toBeFalsy();
  })
  //feature removed
  // it('should emit a contextMenuEvent when add to run is clicked', ()=>{
  //   component.addToRun({objects: [{groupType:'connectedLine', groupId:'groupId1',takeoffId: 'takeoffId1', takeoffItem: 'myitem'}] })
  //   expect(component.contextMenuEvent.emit).toHaveBeenCalled();
  // })

  it('should emit a contextMenuEvent when end run is clicked', ()=>{
    component.endRun();
    expect(component.contextMenuEvent.emit).toHaveBeenCalled();
    expect(component.display).toBeFalsy();
  })

  it('should emit a contextMenuEvent when cancel run is clicked', ()=>{
    component.cancelRun();
    expect(component.contextMenuEvent.emit).toHaveBeenCalled();
    expect(component.display).toBeFalsy();
  })
  //feature removed
  // it('should emit a contextMenuEvent when multi page run is clicked', ()=>{
  //   component.multiPageRun();
  //   expect(component.contextMenuEvent.emit).toHaveBeenCalled();
  //   expect(component.display).toBeFalsy();
  // })
  //feature removed
  // it('should emit a contextMenuEvent when set Elevation is clicked', ()=>{
  //   component.setElevation(10);
  //   expect(component.contextMenuEvent.emit).toHaveBeenCalled();
  //   expect(component.display).toBeFalsy();
  // })

  it('should check for multipage links and return true if one exists', ()=>{
    const objects = [
      {
        multiDrawingLink: true
      }
    ]
    const result = component.checkForMultipageLinks(objects);
    expect(result).toBeTruthy();
  })
  it('should check for multipage links and return false if none exist', ()=>{
    const objects = [
      {
        multiDrawingLink: false
      }
    ]
    const result = component.checkForMultipageLinks(objects);
    expect(result).toBeFalsy();
  })

  describe('getActiveTemplate()', ()=>{
    it('should return the TemplateRef runActiveTemplate if runactivetemplate is the active template', () => {
      component.activeTemplate = "runActiveTemplate";
      const result = component.getActiveTemplate();
      expect(result).toEqual(component.runActiveTemplate);
    });

    it('should return the TemplateRef takeoffSelectedTemplate if takeoffSelectedTemplate is the active template', () => {
      component.activeTemplate = "takeoffSelectedTemplate";
      const result = component.getActiveTemplate();
      expect(result).toEqual(component.takeoffSelectedTemplate);
    });

    it('should return the TemplateRef canvasToolsTemplate if canvasToolsTemplate is the active template', () => {
      component.activeTemplate = "canvasToolsTemplate";
      const result = component.getActiveTemplate();
      expect(result).toEqual(component.canvasToolsTemplate);
    });

    it('should return default value if not active template set', () => {
      component.activeTemplate = "";
      const result = component.getActiveTemplate();
      expect(result).toEqual(component.canvasToolsTemplate);
    });
  });

  describe('ngOnChanges()', ()=>{
    it('should call readContext', () => {
      const readSpy = spyOn(component, "readContext");
      component.selection = "asdf";
      component.ngOnChanges();
      expect(readSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnInit()', ()=>{
    it('should call readContext if selection is truthy', () => {
      const readSpy = spyOn(component, "readContext");
      component.selection = "asdf";
      component.ngOnInit();
      expect(readSpy).toHaveBeenCalled();
    });
  });


});
