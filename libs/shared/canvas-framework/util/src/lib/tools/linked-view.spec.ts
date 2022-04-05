import { ManualAlignStep } from '@hcworkspace/shared/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import { MODES } from '../config/constants';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import Utilities from '../core/utilities';
import LinkedViewTool from './linked-view';
import PointGroupDrawingCompareTool from './point-group-drawing-compare';

describe('LinkedViewTool', () => {
  let dataSerializer: DataSerializer;
  let utilities: Utilities;
  let decoration: Decoration;
  let linkedViewTool: LinkedViewTool;

  beforeEach(() => {
    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);

    linkedViewTool = new LinkedViewTool(dataSerializer, utilities, decoration);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    linkedViewTool.initialize(ActiveCanvas.canvas);

    ActiveTool.setDefaultTool();
    ActiveMode.mode.name = MODES.select;
    ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.pointGroup;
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
          ActiveTool.tool.paused = false;
          spyOn(fabric, 'loadSVGFromURL');
        });
        it('should not reset options', () => {
          ActiveTool.tool.paused = false;
          spyOn(linkedViewTool, 'resetOptions');
          const event = new MouseEvent('test', { button: 0 }); 
        
          linkedViewTool.onMouseUp({ e: event });
          
          expect(linkedViewTool.resetOptions).not.toHaveBeenCalled();
        });

        it('should generate a new group id', () => {
          ActiveTool.tool.paused = false;
          spyOn(linkedViewTool, 'resetOptions');
          const event = new MouseEvent('test', { button: 0 }); 
        
          linkedViewTool.onMouseUp({ e: event });
          
          expect(linkedViewTool.resetOptions).not.toHaveBeenCalled();
        });

        it('should load play2 SVG Icon', () => {
          ActiveTool.tool.pointStyleSVG = "/assets/estimation/images/play2.svg";         
          const event = new MouseEvent('test', { button: 0 });          
       
          linkedViewTool.onMouseUp({ e: event });
         
          expect(fabric.loadSVGFromURL).toHaveBeenCalled();
        });

        
      });
    });
  });
});
