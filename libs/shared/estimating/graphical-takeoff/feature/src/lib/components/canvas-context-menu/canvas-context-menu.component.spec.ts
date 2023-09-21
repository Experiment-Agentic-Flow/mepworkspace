import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ActiveCanvasService,
  AnnotationAddPointProcessor,
  AnnotationDeleteProcessor,
  AnnotationSplitProcessor,
  CanvasManager,
  ContextInfo,
  ContextProcessor,
  CursorEventsProcessor,
  KeyboardEventsHandler,
  NextTakeoff,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  DxContextMenuDoubleComponent,
  DxPopupTestDoubleComponent,
  DxTemplateTestDoubleDirective,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AnnotationClipboard } from '../../services/clipboard/annotation.clipboard';
import { ToolsService } from '../../services/tools.service';
import { CanvasContextMenuComponent } from './canvas-context-menu.component';
import { FabricLengthTakeoffAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

describe('CanvasContextMenuComponent', () => {
  let component: CanvasContextMenuComponent;
  let fixture: ComponentFixture<CanvasContextMenuComponent>;

  const BORDER_TOP_STYLE = 'border-top: 1px solid #C4C4C4;';
  const BORDER_BOTTOM_STYLE = 'border-bottom: 1px solid #C4C4C4;';

  let activeCanvasService: ActiveCanvasService;
  let annotationAddPointProcessor: AnnotationAddPointProcessor;
  let annotationClipboard: AnnotationClipboard;
  let annotationDeleteProcessor: AnnotationDeleteProcessor;
  let annotationSplitProcessor: AnnotationSplitProcessor;
  let canvasManager: CanvasManager;
  let contextProcessor: ContextProcessor;
  let cursorProcessor: CursorEventsProcessor;
  let keyboardEventsHandler: KeyboardEventsHandler;
  let stateService: StateService;
  let toolsService: ToolsService;

  beforeEach(() => {
    stateService = {
      canBranchLengthTakeoff$: of(false),
      canvasSettings$: of({ verticalLength: 'Adder' }),
      enableAddersElevation$: of(true),
      enableMergeSplitAnnotations$: of(true),
      enableMultiPageRuns$: of(true),
      linkAnnotationGroup: jasmine.createSpy('stateService.linkAnnotationGroup') as any,
      selectedDrawing$: of(undefined),
    } as StateService;

    activeCanvasService = MockService(ActiveCanvasService);
    spyOnAllFunctions(activeCanvasService);

    annotationClipboard = MockService(AnnotationClipboard);
    spyOnAllFunctions(annotationClipboard);

    annotationDeleteProcessor = MockService(AnnotationDeleteProcessor);
    spyOnAllFunctions(annotationDeleteProcessor);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    contextProcessor = MockService(ContextProcessor);
    spyOnAllFunctions(contextProcessor);

    cursorProcessor = MockService(CursorEventsProcessor);
    spyOnAllFunctions(cursorProcessor);

    keyboardEventsHandler = MockService(KeyboardEventsHandler);
    spyOnAllFunctions(keyboardEventsHandler);

    toolsService = MockService(ToolsService);
    spyOnAllFunctions(toolsService);

    annotationSplitProcessor = MockService(AnnotationSplitProcessor);
    spyOnAllFunctions(annotationSplitProcessor);

    annotationAddPointProcessor = MockService(AnnotationAddPointProcessor);
    spyOnAllFunctions(annotationAddPointProcessor);

    TestBed.configureTestingModule({
      declarations: [
        CanvasContextMenuComponent,
        DxTemplateTestDoubleDirective,
        DxContextMenuDoubleComponent,
        DxPopupTestDoubleComponent,
      ],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: AnnotationAddPointProcessor, useValue: annotationAddPointProcessor },
        { provide: AnnotationClipboard, useValue: annotationClipboard },
        { provide: AnnotationDeleteProcessor, useValue: annotationDeleteProcessor },
        { provide: AnnotationSplitProcessor, useValue: annotationSplitProcessor },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: ContextProcessor, useValue: contextProcessor },
        { provide: CursorEventsProcessor, useValue: cursorProcessor },
        { provide: KeyboardEventsHandler, useValue: keyboardEventsHandler },
        { provide: StateService, useValue: stateService },
        { provide: ToolsService, useValue: toolsService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    // making sure we don't reuse values from a previous test
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(CanvasContextMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  describe('onShowing()', () => {
    it('should show nothing if e is falsy', () => {
      createComponent().onShowing(null);

      expect(cursorProcessor.onContextMenu).not.toHaveBeenCalled();
    });

    let e;
    beforeEach(() => {
      e = {};
    });

    it('should show nothing if jQEvent is falsy', () => {
      createComponent().onShowing(e);

      expect(cursorProcessor.onContextMenu).not.toHaveBeenCalled();
      expect(e.cancel).not.toBe(true);
    });

    describe('if jQEvent is defined', () => {
      beforeEach(() => {
        e = { jQEvent: new MouseEvent('test') };
      });

      it('should show nothing if contextInfo is falsy', () => {
        createComponent().onShowing(e);

        expect(cursorProcessor.onContextMenu).toHaveBeenCalledWith(e.jQEvent);
        expect(component.items.length).toBe(0);
      });

      describe('if contextInfo is returned', () => {
        let contextInfo: ContextInfo;
        beforeEach(() => {
          contextInfo = { objects: [{ id: 'test' }] } as ContextInfo;
          (cursorProcessor.onContextMenu as any).and.returnValue(contextInfo);
        });

        describe('undoInRunMenuItem', () => {
          it('should show undo item if run supports undo and not disabled', () => {
            (contextProcessor.canUndoInRun as any).and.returnValue(true);
            (contextProcessor.undoDisabled as any).and.returnValue(false);

            createComponent().onShowing(e);

            const item = component.items.find((x) => x.id === 'undoInRunMenuItem');
            expect(item).toBeDefined();
            expect(item.text).toBe('en.canvas.contextMenu.undoInRun');
            expect(item.disabled).toBeFalse();

            item.callback();
            expect(canvasManager.undoInRun).toHaveBeenCalledWith();
          });

          it('should disable undo when run supports undo but undo has been disabled', () => {
            (contextProcessor.canUndoInRun as any).and.returnValue(true);
            (contextProcessor.undoDisabled as any).and.returnValue(true);

            createComponent().onShowing(e);

            const item = component.items.find((x) => x.id === 'undoInRunMenuItem');
            expect(item).toBeDefined();
            expect(item.text).toBe('en.canvas.contextMenu.undoInRun');
            expect(item.disabled).toBeTrue();
          });

          it('should not show undo item if run does not support undo', () => {
            (contextProcessor.canUndoInRun as any).and.returnValue(false);
            (contextProcessor.undoDisabled as any).and.returnValue(false);

            createComponent().onShowing(e);

            const item = component.items.find((x) => x.id === 'undoInRunMenuItem');
            expect(item).not.toBeDefined();
            expect(canvasManager.undoInRun).not.toHaveBeenCalled();
          });
        });

        describe('nextInDrawingCompareMenuItem', () => {
          it('should show next item if run supports next and not disabled', () => {
            (contextProcessor.canNextInDrawingCompare as any).and.returnValue(true);
            (contextProcessor.nextDisabledInDrawingCompare as any).and.returnValue(false);

            createComponent().onShowing(e);

            const item = component.items.find((x) => x.id === 'nextInDrawingCompareMenuItem');
            expect(item).toBeDefined();
            expect(item.text).toBe('en.canvas.contextMenu.next');
            expect(item.disabled).toBeFalse();

            item.callback();
            expect(canvasManager.nextOnDrawingCompare).toHaveBeenCalledWith();
          });

          it('should disable next when run supports next but next has been disabled', () => {
            (contextProcessor.canNextInDrawingCompare as any).and.returnValue(true);
            (contextProcessor.nextDisabledInDrawingCompare as any).and.returnValue(true);

            createComponent().onShowing(e);

            const item = component.items.find((x) => x.id === 'nextInDrawingCompareMenuItem');
            expect(item).toBeDefined();
            expect(item.text).toBe('en.canvas.contextMenu.next');
            expect(item.disabled).toBeTrue();
          });

          it('should not show next item if run does not support undo', () => {
            (contextProcessor.canNextInDrawingCompare as any).and.returnValue(false);
            (contextProcessor.nextDisabledInDrawingCompare as any).and.returnValue(false);

            createComponent().onShowing(e);

            const item = component.items.find((x) => x.id === 'undoInRunMenuItem');
            expect(item).not.toBeDefined();
            expect(canvasManager.nextOnDrawingCompare).not.toHaveBeenCalled();
          });
        });

        it('should show commit item if run can be ended', () => {
          (contextProcessor.canEndRun as any).and.returnValue(true);

          createComponent().onShowing(e);

          const item = component.items.find((x) => x.id === 'commitRunMenuItem');
          expect(item).toBeDefined();
          expect(item.text).toBe('en.canvas.contextMenu.commit');

          item.callback();
          expect(canvasManager.endRun).toHaveBeenCalledWith(false);
        });

        it('should show multi page run item if canMultiPageRun is true and isMultiPageRunsEnabled is true', () => {
          (contextProcessor.canMultiPageRun as any).and.returnValue(true);
          stateService.enableMultiPageRuns$ = of(true);

          createComponent().onShowing(e);

          const item = component.items.find((x) => x.id === 'multiPageRunMenuItem');
          item.callback();
          expect(item).toBeDefined();
          expect(item.text).toBe('en.canvas.contextMenu.multiPageRun');
        });

        it('should not show multi page run item if canMultiPageRun is true and isMultiPageRunsEnabled is false', () => {
          (contextProcessor.canMultiPageRun as any).and.returnValue(true);
          stateService.enableMultiPageRuns$ = of(false);

          createComponent().onShowing(e);

          const item = component.items.find((x) => x.id === 'multiPageRunMenuItem');
          expect(item).not.toBeDefined();
        });

        describe('AddersAndElevations', () => {
          describe('Adders (vertical length is type Adder)', () => {
            it('should show enable adders item if canToggleAddersAndElevations is true and adderElevationPaneOpen is false', () => {
              (contextProcessor.canToggleAddersAndElevations as any).and.returnValue(true);

              createComponent();
              component.adderElevationPaneOpen = false;
              component.onShowing(e);

              const item = component.items.find((x) => x.id === 'toggleAddersMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.adder.enable');

              item.callback();
              expect(canvasManager.toggleAddersAndElevationsMode).toHaveBeenCalled();
            });

            it('should not show adders item if canToggleAddersAndElevations is false', () => {
              (contextProcessor.canToggleAddersAndElevations as any).and.returnValue(false);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'toggleAddersMenuItem');
              expect(item).not.toBeDefined();

              expect(canvasManager.toggleAddersAndElevationsMode).not.toHaveBeenCalled();
            });

            it('should not show adders item if canToggleAddersAndElevations is true and isAddersAndElevationsEnabled is false', () => {
              (contextProcessor.canToggleAddersAndElevations as any).and.returnValue(true);
              stateService.enableAddersElevation$ = of(false);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'toggleAddersMenuItem');
              expect(item).not.toBeDefined();

              expect(canvasManager.toggleAddersAndElevationsMode).not.toHaveBeenCalled();
            });

            it('should show disable adders item if canToggleAddersAndElevations is true and adderElevationPaneOpen is true', () => {
              (contextProcessor.canToggleAddersAndElevations as any).and.returnValue(true);

              createComponent();
              component.adderElevationPaneOpen = true;
              component.onShowing(e);

              const item = component.items.find((x) => x.id === 'toggleAddersMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.adder.disable');

              item.callback();
              expect(canvasManager.toggleAddersAndElevationsMode).toHaveBeenCalled();
            });
          });

          describe('Elevations (vertical length is type Elevation)', () => {
            beforeEach(() => {
              const stateServiceStub = TestBed.inject(StateService);
              stateServiceStub.canvasSettings$ = of(<any>{ verticalLength: 'Elevation' });
              createComponent();
            });

            it('should show enable elevations menu-item if canToggleAddersAndElevations is true and adderElevationPaneOpen is false', () => {
              (contextProcessor.canToggleAddersAndElevations as any).and.returnValue(true);

              component.adderElevationPaneOpen = false;
              component.onShowing(e);

              const item = component.items.find((x) => x.id === 'toggleElevationMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.elevation.enable');

              item.callback();
              expect(canvasManager.toggleAddersAndElevationsMode).toHaveBeenCalled();
            });

            it('should not show elevations menu-item if canToggleAddersAndElevations is false', () => {
              (contextProcessor.canToggleAddersAndElevations as any).and.returnValue(false);

              component.onShowing(e);

              const item = component.items.find((x) => x.id === 'toggleElevationMenuItem');
              expect(item).not.toBeDefined();

              expect(canvasManager.toggleAddersAndElevationsMode).not.toHaveBeenCalled();
            });

            it('should not show elevations menu-item if canToggleAddersAndElevations is true and isAddersAndElevationsEnabled is false', () => {
              (contextProcessor.canToggleAddersAndElevations as any).and.returnValue(true);
              component['isAddersAndElevationsEnabled'] = false;

              component.onShowing(e);

              const item = component.items.find((x) => x.id === 'toggleElevationMenuItem');
              expect(item).not.toBeDefined();

              expect(canvasManager.toggleAddersAndElevationsMode).not.toHaveBeenCalled();
            });

            it('should show disable elevations menu-item if canToggleAddersAndElevations is true and adderElevationPaneOpen is true', () => {
              (contextProcessor.canToggleAddersAndElevations as any).and.returnValue(true);

              component.adderElevationPaneOpen = true;
              component.onShowing(e);

              const item = component.items.find((x) => x.id === 'toggleElevationMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.elevation.disable');

              item.callback();
              expect(canvasManager.toggleAddersAndElevationsMode).toHaveBeenCalled();
            });
          });
        });

        describe('selectedDrawing$', () => {
          it('should return isIsometric as true when scale type is NoScale ', () => {
            const stateServiceStub = TestBed.inject(StateService);
            stateServiceStub.selectedDrawing$ = of(<any>{
              scaleId: '123',
              scale: { id: '123', scaleType: ScaleType.NoScale },
            });

            createComponent();

            expect(component.isIsometric).toBeTruthy();
          });
          it('should return isIsometric as false when selectedDrawing$ is undefined ', () => {
            const stateServiceStub = TestBed.inject(StateService);
            stateServiceStub.selectedDrawing$ = of(<any>undefined);

            createComponent();
            expect(component.isIsometric).toBeFalsy();
          });
          it('should return isIsometric as false when scale is undefined', () => {
            const stateServiceStub = TestBed.inject(StateService);
            stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: '123', scale: undefined });

            createComponent();
            expect(component.isIsometric).toBeFalsy();
          });
        });

        it('should show cancel item if run can be canceled', () => {
          (contextProcessor.canCancelRun as any).and.returnValue(true);

          createComponent().onShowing(e);

          const item = component.items.find((x) => x.id === 'cancelRunMenuItem');
          expect(item).toBeDefined();
          expect(item.text).toBe('en.canvas.contextMenu.cancel');

          item.callback();
          expect(canvasManager.cancelRun).toHaveBeenCalledWith(false);
        });

        it('should not show Copy item if is not selected object ', () => {
          (contextProcessor.canCopy as any).and.returnValue(false);

          createComponent().onShowing(e);

          const item = component.items.find((x) => x.id === 'copyMenuItem');
          expect(item).toBeUndefined();

          expect(annotationClipboard.copy).not.toHaveBeenCalled();
        });

        it('should show Paste item if is not selected object and exist clipboard', () => {
          (contextProcessor.canPaste as any).and.returnValue(true);
          (annotationClipboard.canPaste as any).and.returnValue(true);

          createComponent().onShowing(e);

          const item = component.items.find((x) => x.id === 'pasteMenuItem');
          expect(item).toBeDefined();
          expect(item.text).toBe('en.canvas.contextMenu.paste');

          item.callback();
          expect(annotationClipboard.paste).toHaveBeenCalledWith();
        });

        it('should not show the "Paste" item if not exist clipboard', () => {
          (contextProcessor.canPaste as any).and.returnValue(true);
          (annotationClipboard.canPaste as any).and.returnValue(false);

          createComponent().onShowing(e);

          const item = component.items.find((x) => x.id === 'pasteMenuItem');
          expect(item).toBeUndefined();

          expect(annotationClipboard.paste).not.toHaveBeenCalled();
        });

        describe('selectedObject', () => {
          let selectedObject;
          beforeEach(() => {
            selectedObject = { id: 'test-selected-object-id' };
            contextInfo.selectedObject = selectedObject;
          });

          describe('Bring Forward and Backwards', () => {
            it('should show bring to front item if z order can be changed', () => {
              (contextProcessor.canChangeZOrder as any).and.returnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'annotationBringToFront');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.bringToFront');

              item.callback();
              expect(canvasManager.changeAnnotationZOrder).toHaveBeenCalledWith(selectedObject, 'front');
            });

            it('should show bring forward item if z order can be changed', () => {
              (contextProcessor.canChangeZOrder as any).and.returnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'annotationBringForward');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.bringForward');

              item.callback();
              expect(canvasManager.changeAnnotationZOrder).toHaveBeenCalledWith(selectedObject, 'forward');
            });

            it('should show send backward item if z order can be changed', () => {
              (contextProcessor.canChangeZOrder as any).and.returnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'annotationSendBackward');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.sendBackward');

              item.callback();
              expect(canvasManager.changeAnnotationZOrder).toHaveBeenCalledWith(selectedObject, 'backward');
            });

            it('should show send to back item if z order can be changed', () => {
              (contextProcessor.canChangeZOrder as any).and.returnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'annotationSendToBack');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.sendToBack');

              item.callback();
              expect(canvasManager.changeAnnotationZOrder).toHaveBeenCalledWith(selectedObject, 'back');
            });
          });

          [true, false].forEach((locked) => {
            [true, false].forEach((selectable) => {
              it(`should show ${locked ? 'Lock' : 'Unlock'} if the annotation is ${
                selectable ? '' : 'not'
              } selectable, ${locked ? 'locked' : 'unlocked'} and can toggle lock`, () => {
                selectedObject.selectable = selectable;
                selectedObject.locked = locked;

                (contextProcessor.canToggleLock as any).and.returnValue(true);

                createComponent().onShowing(e);

                const item = component.items.find((x) => x.id === 'annotationWorkspace' + (locked ? 'Unlock' : 'Lock'));
                expect(item).toBeDefined();
                expect(item.text).toBe('en.canvas.contextMenu.' + (locked ? 'unlock' : 'lock'));
                expect(item.cssStyle).toEqual(BORDER_TOP_STYLE);

                item.callback();

                expect(canvasManager.toggleLockAndSaveGroup).toHaveBeenCalledWith(selectedObject);
              });
            });
          });

          describe('Add to Run', () => {
            it('should show the old "Add to Run" item if the selected object support add to run, but does not support branching', () => {
              selectedObject.groupType = 'groupType';
              selectedObject.groupId = 'test-group-Id';
              (contextProcessor.canAddToRun as any).and.returnValue(true);
              stateService.canBranchLengthTakeoff$ = of(false);

              const commandTool = <any>{ tool: { name: 'groupType' } };
              (toolsService.getAdditionTool as jasmine.Spy).and.returnValue(commandTool);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'addToRunMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.addToRun');

              item.callback();
              expect(canvasManager.changeTool).toHaveBeenCalledWith(commandTool);
            });

            it('should show the new "Add to Run" item if the selected object support add to run, and supports branching', () => {
              selectedObject.groupType = 'groupType';
              selectedObject.groupId = 'test-group-Id';
              (contextProcessor.canAddToRun as any).and.returnValue(true);
              stateService.canBranchLengthTakeoff$ = of(true);

              const commandTool = <any>{ tool: { name: 'groupType' } };
              (toolsService.getAdditionFromPointTool as jasmine.Spy).and.returnValue(commandTool);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'addToRunMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.addToRun');

              item.callback();
              expect(canvasManager.changeTool).toHaveBeenCalledWith(commandTool);
            });

            it('should disable tool when a drawing is an Isometric scale associated', () => {
              (contextProcessor.canAddToRun as any).and.returnValue(true);
              const commandTool = <any>{ tool: { name: 'groupType' } };
              (toolsService.getAdditionTool as jasmine.Spy).and.returnValue(commandTool);

              const stateServiceStub = TestBed.inject(StateService);
              stateServiceStub.selectedDrawing$ = of(<any>{
                scaleId: '123',
                scale: { id: '123', scaleType: ScaleType.NoScale },
              });

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'addToRunMenuItem');
              expect(item).toBeDefined();
              expect(item.disabled).toBeTruthy();
              expect(component.isIsometric).toBeTruthy();
            });

            it('should enable tool when a drawing is not an Isometric scale associated', () => {
              (contextProcessor.canAddToRun as any).and.returnValue(true);
              const commandTool = <any>{ tool: { name: 'groupType' } };
              (toolsService.getAdditionTool as jasmine.Spy).and.returnValue(commandTool);

              const stateServiceStub = TestBed.inject(StateService);
              stateServiceStub.selectedDrawing$ = of(<any>undefined);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'addToRunMenuItem');
              expect(item).toBeDefined();
              expect(item.disabled).toBeFalsy();
              expect(component.isIsometric).toBeFalsy();
            });

            it('should NOT display the "Add to Run" item without isAddition tool', () => {
              (contextProcessor.canAddToRun as any).and.returnValue(true);

              (toolsService.getAdditionTool as jasmine.Spy).and.returnValue(undefined);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'addToRunMenuItem');
              expect(item).not.toBeDefined();
            });

            it('should not show the "Add to Run" item if the selected object doesn\'t support add to run', () => {
              (contextProcessor.canAddToRun as any).and.returnValue(false);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'addToRunMenuItem');
              expect(item).toBeUndefined();

              expect(toolsService.getAdditionTool).not.toHaveBeenCalled();
              expect(canvasManager.changeTool).not.toHaveBeenCalled();
            });
          });

          describe('Include in/Exclude from Count', () => {
            it('should show the "Include in Count" item if the selected object supports include in count and the count state is false', () => {
              contextInfo.selectedObject.groupId = 'test-group-id';
              contextInfo.selectedObject.id = 'test-id';
              contextInfo.selectedObject.counted = false;
              (contextProcessor.canToggleIncludeInCount as any).and.returnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'includeInCountMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.includeInCount');

              item.callback();
              expect(canvasManager.updateObjectCountById).toHaveBeenCalledWith({
                groupId: 'test-group-id',
                id: 'test-id',
                counted: true,
              });
            });

            it('should show the "Exclude from Count" item if the selected object supports exclude from count and the count state is true', () => {
              contextInfo.selectedObject.groupId = 'test-group-id';
              contextInfo.selectedObject.id = 'test-id';
              contextInfo.selectedObject.counted = true;
              (contextProcessor.canToggleIncludeInCount as any).and.returnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'includeInCountMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.excludeFromCount');

              item.callback();
              expect(canvasManager.updateObjectCountById).toHaveBeenCalledWith({
                groupId: 'test-group-id',
                id: 'test-id',
                counted: false,
              });
            });
          });

          describe('Add Point To Line', () => {
            it('should show the "Add Point" item if the selected object supports add point', () => {
              selectedObject.groupType = 'groupType';
              selectedObject.groupId = 'test-group-Id';
              (contextProcessor.canAddPointToLine as any).and.returnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'addPointMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.addPoint');
            });

            it('should NOT show the "Add point" item if the selected object doesn\'t support add point', () => {
              (contextProcessor.canAddPointToLine as any).and.returnValue(false);

              createComponent().onShowing(e);

              expect(component.items.some((x) => x.id === 'addPointMenuItem')).toBe(false);
            });

            it('should call addPointToLine passing in the contextInfo on addPointMenuItem when addPoint is chosen', () => {
              const point = { x: 1, y: 1 };
              const group = [{ id: 'test' }] as FabricLengthTakeoffAnnotation[];
              contextInfo.canvasClickPoint = point;
              contextInfo.group = group;
              (contextProcessor.canAddPointToLine as any).and.returnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'addPointMenuItem');
              item.callback();

              expect(annotationAddPointProcessor.addPointToLineAndSave).toHaveBeenCalledWith(
                group,
                selectedObject,
                point
              );
            });
          });

          describe('Split Annotations', () => {
            it('should show the "Split" item if the selected object supports split', () => {
              selectedObject.groupType = 'groupType';
              selectedObject.groupId = 'test-group-Id';
              (contextProcessor.canSplit as any).and.returnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'splitMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.split');
            });

            it('should NOT show the "Split" item if the selected object doesn\'t support split', () => {
              (contextProcessor.canSplit as any).and.returnValue(false);

              createComponent().onShowing(e);

              expect(component.items.some((x) => x.id === 'splitMenuItem')).toBe(false);
            });

            it('should NOT show the "Split" item if the feature flag is not enabled', () => {
              const stateServiceStub = TestBed.inject(StateService);
              stateServiceStub.enableMergeSplitAnnotations$ = of(false);
              (contextProcessor.canSplit as any).and.returnValue(true);

              createComponent().onShowing(e);

              expect(component.items.some((x) => x.id === 'splitMenuItem')).toBe(false);
            });
            it('should call splitAnnotationGroup passing in the contextInfo on splitMenuItem when split is chosen', () => {
              (contextProcessor.canSplit as any).and.returnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'splitMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.split');

              item.callback();

              expect(annotationSplitProcessor.splitAnnotationGroup).toHaveBeenCalledWith({
                objects: [{ id: 'test' }],
                selectedObject: selectedObject,
              });
            });
          });

          describe('Merge Annotations', () => {
            it('should show the "Merge" item if the selected object supports merge', () => {
              (contextProcessor.canMerge as any).and.returnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'mergeMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.merge');
            });

            it('should NOT show the "Merge" item if the selected object doesn\'t support merge', () => {
              (contextProcessor.canMerge as any).and.returnValue(false);

              createComponent().onShowing(e);

              expect(component.items.some((x) => x.id === 'mergeMenuItem')).toBe(false);
            });

            it('should NOT show the "Merge" item if the feature flag is not enabled', () => {
              const stateServiceStub = TestBed.inject(StateService);
              stateServiceStub.enableMergeSplitAnnotations$ = of(false);
              (contextProcessor.canMerge as any).and.returnValue(true);

              createComponent().onShowing(e);

              expect(component.items.some((x) => x.id === 'mergeMenuItem')).toBe(false);
            });

            it('should call activateMergeMode when merge is chosen', () => {
              (contextProcessor.canMerge as any).and.returnValue(true);

              createComponent().onShowing(e);
              const item = component.items.find((x) => x.id === 'mergeMenuItem');
              item.callback();

              expect(canvasManager.activateMergeMode).toHaveBeenCalledWith(contextInfo);
            });
          });

          describe('Delete', () => {
            it('should not show the "Delete" item if the activeRun is in progress', () => {
              (contextProcessor.canDelete as any).and.returnValue(false);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'deleteAnnotationMenuItem');
              expect(item).toBeUndefined();

              expect(annotationDeleteProcessor.deleteActiveObjects).not.toHaveBeenCalled();
            });

            it('should show the "Delete" item if the activeRun is not in progress', () => {
              (contextProcessor.canDelete as any).and.returnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'deleteAnnotationMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.deleteAnnotation');

              item.callback();

              expect(annotationDeleteProcessor.deleteActiveObjects).toHaveBeenCalledWith();
            });
          });

          describe('Copy', () => {
            it('should show the "Copy" item if the selected object can be copy', () => {
              (contextProcessor.canCopy as jasmine.Spy).and.returnValue(true);
              (annotationClipboard.canCopy as jasmine.Spy).and.returnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'copyMenuItem');
              expect(item).toBeDefined();
              expect(item.disabled).toBeFalsy();
              expect(item.text).toBe('en.canvas.contextMenu.copy');

              expect(annotationClipboard.canCopy).toHaveBeenCalled();

              item.callback();
              expect(annotationClipboard.copy).toHaveBeenCalledWith();
            });

            it('should show disabled "Copy" item if selected object can\'t copy', () => {
              (contextProcessor.canAddToRun as jasmine.Spy).and.returnValue(true);
              (contextProcessor.canCopy as jasmine.Spy).and.returnValue(true);
              (annotationClipboard.canCopy as jasmine.Spy).and.returnValue(false);
              (toolsService.getAdditionTool as jasmine.Spy).and.returnValue({});

              createComponent().onShowing(e);

              const copyItem = component.items.find((x) => x.id === 'copyMenuItem');
              expect(copyItem).toBeDefined();
              expect(copyItem.disabled).toBeTruthy();
              expect(copyItem.cssStyle).toEqual('');
              expect(copyItem.text).toBe('en.canvas.contextMenu.copy');

              expect(annotationClipboard.canCopy).toHaveBeenCalled();

              copyItem.callback();
              expect(annotationClipboard.copy).toHaveBeenCalledWith();

              const addToRunItem = component.items.find((x) => x.id === 'addToRunMenuItem');
              expect(addToRunItem).toBeDefined();
              expect(addToRunItem.disabled).toBeFalsy();
              expect(addToRunItem.cssStyle).toEqual(BORDER_BOTTOM_STYLE);
            });
          });

          describe('Paste', () => {
            it('should not show the "Paste" item if is selected object', () => {
              (contextProcessor.canPaste as any).and.returnValue(false);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'pasteMenuItem');
              expect(item).toBeUndefined();

              expect(annotationClipboard.paste).not.toHaveBeenCalled();
            });
          });

          describe('Link to Estimating', () => {
            it('should not show the "Link to Estimating" item if cannot link', () => {
              (contextProcessor.canLinkToEstimating as any).and.returnValue(false);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'contextLinkToEstimating');
              expect(item).toBeUndefined();
            });

            it('should show the "Link to Estimating" item if can link', () => {
              (contextProcessor.canLinkToEstimating as any).and.returnValue(true);
              contextInfo.selectedObject = { groupId: 'test-group-id' };
              spyOnProperty(activeCanvasService, 'nextTakeoff', 'get').and.returnValue({
                takeoffId: 'test-takeoff-id',
              } as NextTakeoff);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'contextLinkToEstimating');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.linkToEstimating');

              item.callback();

              expect(canvasManager.clearSelection).toHaveBeenCalledWith();
              expect(stateService.linkAnnotationGroup).toHaveBeenCalledWith('test-group-id', 'test-takeoff-id');
            });

            it('should not show the "Cancel" item if cannot cancel link step', () => {
              (contextProcessor.canCancelLinkToEstimating as any).and.returnValue(false);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'cancelLinkToEstimating');
              expect(item).toBeUndefined();
            });

            it('should show the "Cancel" item if cannot cancel link step', () => {
              (contextProcessor.canCancelLinkToEstimating as any).and.returnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'cancelLinkToEstimating');
              expect(item).toBeDefined();
              expect(item.text).toBe('en.canvas.contextMenu.cancel');

              item.callback();

              expect(canvasManager.cancelLinkToEstimatingStep).toHaveBeenCalled();
            });
          });
        });
      });
    });
  });

  describe('onItemClick()', () => {
    it('should call the item callback', () => {
      const callback = jasmine.createSpy('callback');
      createComponent().onItemClick({
        itemData: {
          id: '',
          cssStyle: '',
          text: '',
          callback,
        },
      });
      expect(callback).toHaveBeenCalled();
    });

    it('should enable listening to canvas keyboard events', () => {
      createComponent().onItemClick({
        itemData: {
          id: '',
          cssStyle: '',
          text: '',
          callback: () => {},
        },
      });
      expect(keyboardEventsHandler.toggleListeningToKeyboardEvents).toHaveBeenCalledWith(true);
    });
  });
});
