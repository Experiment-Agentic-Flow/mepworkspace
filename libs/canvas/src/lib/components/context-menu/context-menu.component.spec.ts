import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StateService, ToolsService } from '@hcworkspace/canvas';
import {
  CanvasManager,
  ContextInfo,
  ContextProcessor,
  CursorEventsProcessor,
} from '@hcworkspace/shared/canvas-framework/util';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

import { ContextMenuComponent } from './context-menu.component';

describe('ContextMenuComponent', () => {
  let component: ContextMenuComponent;
  let fixture: ComponentFixture<ContextMenuComponent>;

  let canvasManager: CanvasManager;
  let contextProcessor: ContextProcessor;
  let cursorProcessor: CursorEventsProcessor;
  let toolsService: ToolsService;
  let stateService: StateService;

  beforeEach(() => {
    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);
    contextProcessor = MockService(ContextProcessor);
    spyOnAllFunctions(contextProcessor);
    cursorProcessor = MockService(CursorEventsProcessor);
    spyOnAllFunctions(cursorProcessor);
    toolsService = MockService(ToolsService);
    spyOnAllFunctions(toolsService);
    stateService = {
      lcFeatures$: of(true),
      enableCopyPasteAnnotations$: of(true),
      enableDimensionTool$: of(true),
      enableHighlighterTool$: of(true),
      enableLengthTool$: of(true),
      enableManualCountTool$: of(true),
      enablePolygonWorkspaceTool$: of(true),
      enableRectangularWorkspaceTool$: of(true),
    };

    TestBed.configureTestingModule({
      declarations: [ContextMenuComponent],
      imports: [TranslocoTestingModule],
      providers: [
        {
          provide: CanvasManager,
          useValue: canvasManager,
        },
        {
          provide: ContextProcessor,
          useValue: contextProcessor,
        },
        {
          provide: CursorEventsProcessor,
          useValue: cursorProcessor,
        },
        {
          provide: ToolsService,
          useValue: toolsService,
        },
        {
          provide: StateService,
          useValue: stateService,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ContextMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('onShowing()', () => {
    it('should show nothing if e is falsy', () => {
      component.onShowing(null);

      expect(cursorProcessor.onContextMenu).not.toHaveBeenCalled();
    });

    let e;
    beforeEach(() => {
      e = {};
    });

    it('should show nothing if jQEvent is falsy', () => {
      component.onShowing(e);

      expect(cursorProcessor.onContextMenu).not.toHaveBeenCalled();
      expect(e.cancel).not.toBe(true);
    });

    describe('if jQEvent is defined', () => {
      beforeEach(() => {
        e = { jQEvent: new MouseEvent('test') };
      });

      it('should show nothing if contextInfo is falsy', () => {
        component.onShowing(e);

        expect(cursorProcessor.onContextMenu).toHaveBeenCalledWith(e.jQEvent);
        expect(e.cancel).toBe(true);
        expect(component.items.length).toBe(0);
      });

      describe('if contextInfo is returned', () => {
        let contextInfo: ContextInfo;
        beforeEach(() => {
          contextInfo = {} as ContextInfo;
          (cursorProcessor.onContextMenu as any).and.returnValue(contextInfo);
        });

        it('should show commit item if run can be ended', () => {
          (contextProcessor.canEndRun as any).and.returnValue(true);

          component.onShowing(e);

          const item = component.items.find((x) => x.id === 'commitRunMenuItem');
          expect(item).toBeDefined();
          expect(item.text).toBe('en.graphicalTakeoff.contextMenu.commit');

          item.callback();
          expect(canvasManager.endRun).toHaveBeenCalledWith(false);
        });

        it('should show cancel item if run can be ended', () => {
          (contextProcessor.canCancelRun as any).and.returnValue(true);

          component.onShowing(e);

          const item = component.items.find((x) => x.id === 'cancelRunMenuItem');
          expect(item).toBeDefined();
          expect(item.text).toBe('en.graphicalTakeoff.contextMenu.cancel');

          item.callback();
          expect(canvasManager.cancelRun).toHaveBeenCalledWith(false);
        });

        describe('selectedObject', () => {
          let selectedObject;
          beforeEach(() => {
            selectedObject = { id: 'test-selected-object-id' };
            contextInfo.selectedObject = selectedObject;
          });

          it('should show bring to front item if z order can be changed', () => {
            (contextProcessor.canChangeZOrder as any).and.returnValue(true);

            component.onShowing(e);

            const item = component.items.find((x) => x.id === 'annotationBringToFront');
            expect(item).toBeDefined();
            expect(item.text).toBe('en.graphicalTakeoff.contextMenu.bringToFront');

            item.callback();
            expect(canvasManager.changeAnnotationZOrder).toHaveBeenCalledWith(selectedObject, 'front');
          });

          it('should show bring forward item if z order can be changed', () => {
            (contextProcessor.canChangeZOrder as any).and.returnValue(true);

            component.onShowing(e);

            const item = component.items.find((x) => x.id === 'annotationBringForward');
            expect(item).toBeDefined();
            expect(item.text).toBe('en.graphicalTakeoff.contextMenu.bringForward');

            item.callback();
            expect(canvasManager.changeAnnotationZOrder).toHaveBeenCalledWith(selectedObject, 'forward');
          });

          it('should show send backward item if z order can be changed', () => {
            (contextProcessor.canChangeZOrder as any).and.returnValue(true);

            component.onShowing(e);

            const item = component.items.find((x) => x.id === 'annotationSendBackward');
            expect(item).toBeDefined();
            expect(item.text).toBe('en.graphicalTakeoff.contextMenu.sendBackward');

            item.callback();
            expect(canvasManager.changeAnnotationZOrder).toHaveBeenCalledWith(selectedObject, 'backward');
          });

          it('should show send to back item if z order can be changed', () => {
            (contextProcessor.canChangeZOrder as any).and.returnValue(true);

            component.onShowing(e);

            const item = component.items.find((x) => x.id === 'annotationSendToBack');
            expect(item).toBeDefined();
            expect(item.text).toBe('en.graphicalTakeoff.contextMenu.sendToBack');

            item.callback();
            expect(canvasManager.changeAnnotationZOrder).toHaveBeenCalledWith(selectedObject, 'back');
          });

          [true, false].forEach((locked) => {
            [true, false].forEach((selectable) => {
              it(`should show ${locked ? 'Lock' : 'Unlock'} if the annotation is ${
                selectable ? '' : 'not'
              } selectable, ${locked ? 'locked' : 'unlocked'} and can toogle workspace`, () => {
                selectedObject.selectable = selectable;
                selectedObject.locked = locked;

                (contextProcessor.canToggleLockWorkspace as any).and.returnValue(true);

                component.onShowing(e);

                const item = component.items.find((x) => x.id === 'annotationWorkspace' + (locked ? 'Unlock' : 'Lock'));
                expect(item).toBeDefined();
                expect(item.text).toBe('en.graphicalTakeoff.contextMenu.' + (locked ? 'unlock' : 'lock'));
                expect(item.cssStyle).toEqual('border-top: 1px solid #C4C4C4;');

                item.callback();

                expect(canvasManager.changeAnnotationZOrder).toHaveBeenCalledWith(
                  selectedObject,
                  selectable ? 'back' : 'front'
                );
                expect(canvasManager.toggleAnnotationLock).toHaveBeenCalledWith(selectedObject);
              });
            });
          });

          it('should show the "Add to Run" item if the selected object support add to run', () => {
            selectedObject.groupType = 'groupType';
            selectedObject.groupId = 'test-group-Id';
            (contextProcessor.canAddToRun as any).and.returnValue(true);

            const commandTool = <any>{ tool: { name: 'groupType' } };
            (toolsService.getCanvasTools as jasmine.Spy).and.returnValue([commandTool]);

            component.onShowing(e);

            const item = component.items.find((x) => x.id === 'addToRunMenuItem');
            expect(item).toBeDefined();
            expect(item.text).toBe('en.graphicalTakeoff.contextMenu.addToRun');

            item.callback();
            const expectedCommand = { ...commandTool };
            Object.assign(expectedCommand.tool, { isAddition: true, groupId: 'test-group-Id' });
            expect(canvasManager.changeTool).toHaveBeenCalledWith(expectedCommand);
          });

          it('should not show the "Add to Run" item if feature flags "enableManualCountTool$" = false and "enableLengthTool$" = false', () => {
            (contextProcessor.canAddToRun as any).and.returnValue(true);
            stateService.enableManualCountTool$ = of(false);
            stateService.enableLengthTool$ = of(false);

            fixture = TestBed.createComponent(ContextMenuComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            component.onShowing(e);

            const item = component.items.find((x) => x.id === 'addToRunMenuItem');
            expect(item).toBeUndefined();

            expect(toolsService.getCanvasTools).not.toHaveBeenCalled();
            expect(canvasManager.changeTool).not.toHaveBeenCalled();
          });

          it('should display the "Add to Run" item without isAddition tool', () => {
            (contextProcessor.canAddToRun as any).and.returnValue(true);

            const commandTool = <any>{};
            (toolsService.getCanvasTools as jasmine.Spy).and.returnValue([commandTool]);

            component.onShowing(e);

            const item = component.items.find((x) => x.id === 'addToRunMenuItem');
            expect(item).toBeDefined();
            expect(item.text).toBe('en.graphicalTakeoff.contextMenu.addToRun');

            item.callback();
            expect(commandTool.tool).toBeUndefined();

            expect(canvasManager.changeTool).not.toHaveBeenCalled();
          });

          it('should not show the "Add to Run" item if the selected object doesn\'t support add to run', () => {
            (contextProcessor.canAddToRun as any).and.returnValue(false);

            component.onShowing(e);

            const item = component.items.find((x) => x.id === 'addToRunMenuItem');
            expect(item).toBeUndefined();

            expect(toolsService.getCanvasTools).not.toHaveBeenCalled();
            expect(canvasManager.changeTool).not.toHaveBeenCalled();
          });
        });
      });
    });
  });

  describe('onItemClick()', () => {
    it('should call the item callback', () => {
      const callback = jasmine.createSpy('callback');
      component.onItemClick({
        itemData: {
          id: '',
          cssStyle: '',
          text: '',
          callback,
        },
      });
      expect(callback).toHaveBeenCalled();
    });
  });
});
