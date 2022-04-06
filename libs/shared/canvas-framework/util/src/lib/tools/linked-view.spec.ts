import { TestBed } from '@angular/core/testing';
import { CANVAS_CALLBACK } from '@hcworkspace/data-models/estimate-models';
import { ManualAlignStep } from '@hcworkspace/shared/annotations/model';
import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import { MODES } from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import LinkedViewTool from './linked-view';
import PointGroupDrawingCompareTool from './point-group-drawing-compare';

describe('LinkedViewTool', () => {
  let dataSerializer: DataSerializer;
  let utilities: Utilities;
  let decoration: Decoration;
  let linkedViewTool: LinkedViewTool;

  beforeEach(() => {
    dataSerializer = MockService(DataSerializer);

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);

    linkedViewTool = new LinkedViewTool(dataSerializer);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    linkedViewTool.initialize(ActiveCanvas.canvas);

    ActiveTool.setDefaultTool();
    ActiveMode.mode.name = MODES.select;
    ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.linkedView;
    ActiveTool.tool.paused = false;
    spyOn(ObjectFactory,"buildPathGroup").and.returnValue(<any>{
      scaleToWidth(width){},
      scaleToHeight(height){},
      id:"1234"
    })
    spyOn(CallbackHandler, 'invoke');
    spyOn(dataSerializer,"serializeObject").and.returnValue(<any>{id:"12345"})          
  });

  afterEach(() => {
    ActiveTool.setDefaultTool();
    ActiveRun.run = [];
  });

  describe('onMouseUp', () => {

    describe('if anything but left mouse clicked', () => {
      it('should do nothing', () => {
        const event = new MouseEvent('test', { button: 2 });
        ActiveTool.tool.drawingCompare = false;
        spyOn(fabric, 'loadSVGFromURL');
        linkedViewTool.onMouseUp({ e: event });
        expect(fabric.loadSVGFromURL).not.toHaveBeenCalled();
      });
    });

    describe('if main button (left click) was pressed', () => {
      it('should reset options if active tool is paused', () => {
        ActiveTool.tool.paused = true;
        spyOn(linkedViewTool, 'resetOptions');
        const event = new MouseEvent('test', { button: 0 }); 
      
        linkedViewTool.onMouseUp({ e: event });
        
        expect(linkedViewTool.resetOptions).toHaveBeenCalled();
      });

      describe('if active tool is not paused', () => {
        beforeEach(() => {
         
         
        });

        it('should set the Active.tool.groupId to the generatedId if an id hasnt already been set', (done) => {
          ActiveTool.tool.pointStyleSVG = "/assets/estimation/images/play2.svg";         
          const event = new MouseEvent('test', { button: 0 });   
          spyOn(ObjectUtils,"generateGuid"); 
          
          spyOn(fabric,"loadSVGFromURL").and.callFake((_svgPath, callback) => {
            callback([new fabric.Object(), new fabric.Object()],null);
            done();
          });

          linkedViewTool.onMouseUp({ e: event });

          expect(ObjectUtils.generateGuid).toHaveBeenCalled();
        });

        it('should get the pointer from the mouse event', (done) => {         
          const event = new MouseEvent('test', { button: 0 });   
          spyOn(ObjectUtils,"generateGuid"); 
          
          spyOn(fabric,"loadSVGFromURL").and.callFake((_svgPath, callback) => {
            callback([new fabric.Object(), new fabric.Object()],null);
            done();
          });

          linkedViewTool.onMouseUp({ e: event });

          expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(event);
        });
      

        it('should load play2 SVG Icon', (done) => {
          ActiveTool.tool.pointStyleSVG = "/assets/estimation/images/play2.svg";         
          const event = new MouseEvent('test', { button: 0 });    

          spyOn(fabric,"loadSVGFromURL").and.callFake((_svgPath, callback) => {
            expect(CallbackHandler.invoke).not.toHaveBeenCalled();
    
            callback([new fabric.Object(), new fabric.Object()],null);

            expect(dataSerializer.serializeObject).toHaveBeenCalledWith(jasmine.objectContaining({id: "1234"}));    
    
            expect(CallbackHandler.invoke).toHaveBeenCalledWith(
              {
                name: CANVAS_CALLBACK.linkedViewPointPlaced,
                type: 'notify',
                data: { viewData: [{ id: '12345' }] },
              }
            );
    
            done();
          });

          linkedViewTool.onMouseUp({ e: event });
         
          expect(fabric.loadSVGFromURL).toHaveBeenCalled();
        });
      });
    });
  });

  describe('isActive', () => {
    it('should return true if active tool name is linkedView', () => {
      ActiveTool.tool.name = "linkedView";
      
      const isActive = linkedViewTool.isActive();

      expect(isActive).toBe(true);
    });

    it('should return false if active tool name is not linkedView', () => {
      ActiveTool.tool.name = "test";
      
      const isActive = linkedViewTool.isActive();

      expect(isActive).toBe(false);
    });
  });

  describe('cancelRun', () => {
    [true, false].forEach((external) => {
      it('should remove the unsaved linkedViews from the canvas', () => {
        (ActiveCanvas.canvas.requestRenderAll as jasmine.Spy).calls.reset();
        (CallbackHandler.invoke as jasmine.Spy).calls.reset();

        linkedViewTool.cancelRun({ isExternal: external });

        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();

      });

      it('should do nothing if external is null', () => {
        (ActiveCanvas.canvas.requestRenderAll as jasmine.Spy).calls.reset();
        (CallbackHandler.invoke as jasmine.Spy).calls.reset();

        linkedViewTool.cancelRun({ isExternal: null });

        expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();

      });
    });
    
  });
});


