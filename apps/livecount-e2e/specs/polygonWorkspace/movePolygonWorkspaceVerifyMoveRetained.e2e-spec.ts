import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Move polygon workspace then navigate to Drawings Page, verify move and annotation properties retained without changes on return to canvas', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _stateHandler = new StateHandler();
  const _workspaceHelper = new WorkspaceHelper();
  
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

  describe('Move polygon workspace then navigate to Drawings Page, verify move and DEFAULT annotation properties retained without changes on return to canvas', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord900];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85, CoordinatesResources.YCoord150, CoordinatesResources.YCoord150];
      const xArrayMove = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord500];
      const yArrayMove = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, 'endRun');
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await _annotationDrawHelper.MoveAnnotationVerifyMoveRetained(xArrayMove[0], xArrayMove[1], yArrayMove[0], yArrayMove[1]);
      await browser.sleep(500);
    });

    it('should verify annotation Label property for moved Polygon Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 0, 0)).toBe('Polygon Workspace 1');
    });

    it('should verify annotation Detail Scale property for moved Polygon Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetWorkspaceDetailScale('name', 0, 0)).toBe('1/8" = 1\'');
    });

    it('should verify annotation Top property for moved Polygon Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('top', 0, 0)).toBe(-1050.0779220779223);
    });

    it('should verify annotation Left property for moved Polygon Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('left', 0, 0)).toBe(-1429.519480519481);
    });
  });

  describe('Move polygon workspace then navigate to Drawings Page, verify move and CUSTOM annotation properties retained without changes on return to canvas', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord900];
      const yArray = [CoordinatesResources.YCoord200, CoordinatesResources.YCoord200, CoordinatesResources.YCoord300, CoordinatesResources.YCoord300];
      const xArrayMove = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord500];
      const yArrayMove = [CoordinatesResources.YCoord250, CoordinatesResources.YCoord250];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, 'endRun');
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', '1/16" = 1\'');
      await _annotationDrawHelper.MoveAnnotationVerifyMoveRetained(xArrayMove[0], xArrayMove[1], yArrayMove[0], yArrayMove[1]);
      await browser.sleep(500);
    });

    it('should verify annotation Label property for moved Polygon Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 1, 0)).toBe('customPolyWS');
    });

    it('should verify annotation Detail Scale property for moved Polygon Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetWorkspaceDetailScale('name', 1, 0)).toBe('1/16" = 1\'');
    });

    it('should verify annotation Left property for moved Polygon Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('left', 1, 0)).toBe(-1429.519480519481);
    });

    it('should verify annotation Top property for moved Polygon Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('top', 1, 0)).toBe(-619.9480519480522);
    });
  });

  describe('Move polygon workspace then navigate to Drawings Page, verify move, CUSTOM annotation properties and CALIBRATED scale retained without changes on return to canvas', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord900];
      const yArray = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord300, CoordinatesResources.YCoord400, CoordinatesResources.YCoord400];
      const xArrayMove = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord500];
      const yArrayMove = [CoordinatesResources.YCoord350, CoordinatesResources.YCoord350];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, 'endRun');
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArray, yArray);
      await _annotationDrawHelper.MoveAnnotationVerifyMoveRetained(xArrayMove[0], xArrayMove[1], yArrayMove[0], yArrayMove[1]);
      await browser.sleep(500);
    });

    it('should verify annotation Label property for moved Polygon Workspace annotation with CUSTOM name and CALIBRATE scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 2, 0)).toBe('customPolyWS');
    });

    it('should verify annotation Detail Scale property for moved Polygon Workspace annotation with CUSTOM name and CALIBRATE scale', async () => {
      expect(await _stateHandler.GetWorkspaceDetailScale('name', 2, 0)).toBe('0.78" = 1\'');
    });

    it('should verify annotation Left property for moved Polygon Workspace annotation with CUSTOM name and CALIBRATE scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('left', 2, 0)).toBe(-1429.519480519481);
    });

    it('should verify annotation Top property for moved Polygon Workspace annotation with CUSTOM name and CALIBRATE scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('top', 2, 0)).toBe(-245.9220779220782);
    });
  }); 

});