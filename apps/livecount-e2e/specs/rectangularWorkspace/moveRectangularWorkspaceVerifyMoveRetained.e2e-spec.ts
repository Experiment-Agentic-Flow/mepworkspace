import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Move rectangular workspace then navigate to Drawings Page, verify move and annotation properties retained without changes on return to canvas', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _workspaceHelper = new WorkspaceHelper();
  const _stateHandler = new StateHandler();
  
  const distance = 15;
  const projectName = 'LCC Automation';
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Move rectangular workspace then navigate to Drawings Page, verify move and DEFAULT annotation properties retained without changes on return to canvas', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord150];
      const xArrayMove = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord500];
      const yArrayMove = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];
      
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await _annotationDrawHelper.MoveAnnotationVerifyMoveRetained(xArrayMove[0], xArrayMove[1], yArrayMove[0], yArrayMove[1]);
      await browser.sleep(500);
    });

    it('should verify annotation Area property for moved Rectangular Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 0, 0)).toBe(1894.4450666666658);
    });
  
    it('should verify annotation Length property for moved Rectangular Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 0)).toBe(227.53);
    });

    it('should verify annotation Left property for moved Rectangular Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('left', 0, 0)).toBe(-865.48);
    });

    it('should verify annotation Top property for moved Rectangular Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('top', 0, 0)).toBe(-925.52);
    });

    it('should verify annotation Label property for moved Rectangular Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 0, 0)).toBe('Workspace 1');
    });

    it('should verify annotation Detail Scale property for moved Rectangular Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetWorkspaceDetailScale('name', 0, 0)).toBe('1/8" = 1\'');
    });
  });

  describe('Move rectangular workspace then navigate to Drawings Page, verify move and CUSTOM annotation properties retained without changes on return to canvas', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord200, CoordinatesResources.YCoord300];
      const xArrayMove = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord500];
      const yArrayMove = [CoordinatesResources.YCoord250, CoordinatesResources.YCoord250];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', '1/16" = 1\'');
      await _annotationDrawHelper.MoveAnnotationVerifyMoveRetained(xArrayMove[0], xArrayMove[1], yArrayMove[0], yArrayMove[1]);
      await browser.sleep(500);
    });

    it('should verify annotation Area property for moved Rectangular Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 1, 0)).toBe(2914.524877777777);
    });
  
    it('should verify annotation Length property for moved Rectangular Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 1, 0)).toBe(249.35);
    });

    it('should verify annotation Left property for moved Rectangular Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('left', 1, 0)).toBe(-865.48);
    });

    it('should verify annotation Top property for moved Rectangular Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('top', 1, 0)).toBe(-429.94);
    });

    it('should verify annotation Label property for moved Rectangular Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 1, 0)).toBe('customRectWS');
    });

    it('should verify annotation Detail Scale property for moved Rectangular Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetWorkspaceDetailScale('name', 1, 0)).toBe('1/16" = 1\'');
    });
  });

  describe('Move rectangular workspace then navigate to Drawings Page, verify move, CUSTOM annotation properties and CALIBRATED scale retained without changes on return to canvas', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord400];
      const xArrayMove = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord500];
      const yArrayMove = [CoordinatesResources.YCoord350, CoordinatesResources.YCoord350];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArray, yArray);
      await _annotationDrawHelper.MoveAnnotationVerifyMoveRetained(xArrayMove[0], xArrayMove[1], yArrayMove[0], yArrayMove[1]);
      await browser.sleep(500);
    });

    it('should verify annotation Area property for moved Rectangular Workspace annotation with CUSTOM name and CALIBRATE scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 2, 0)).toBe(2914.524877777777);
    });
  
    it('should verify annotation Length property for moved Rectangular Workspace annotation with CUSTOM name and CALIBRATE scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 2, 0)).toBe(249.35);
    });

    it('should verify annotation Left property for moved Rectangular Workspace annotation with CUSTOM name and CALIBRATE scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('left', 2, 0)).toBe(-865.48);
    });

    it('should verify annotation Top property for moved Rectangular Workspace annotation with CUSTOM name and CALIBRATE scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('top', 2, 0)).toBe(-55.91);
    });

    it('should verify annotation Label property for moved Rectangular Workspace annotation with CUSTOM name and CALIBRATE scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 2, 0)).toBe('customRectWS');
    });

    it('should verify annotation Detail Scale property for moved Rectangular Workspace annotation with CUSTOM name and CALIBRATE scale', async () => {
      expect(await _stateHandler.GetWorkspaceDetailScale('name', 2, 0)).toBe('0.82" = 1\'');
    });
  });
});