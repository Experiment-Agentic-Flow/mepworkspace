import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Polygon Workspace annotation and verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _stateHandler = new StateHandler();
  const _workspaceHelper = new WorkspaceHelper();

  const projectName = 'LCC Automation';
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw Polygon Workspace annotation and verify DEFAULT annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord85, CoordinatesResources.XCoord150, CoordinatesResources.XCoord150, CoordinatesResources.XCoord85];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85, CoordinatesResources.YCoord100, CoordinatesResources.YCoord150];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, 'endRun');
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await browser.sleep(500);
    });

    it('should verify annotation ID property for placed Polygon Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 0)).toBeDefined()
    });

    it('should verify annotation Type property for placed Polygon Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 0)).toBe('polygonWorkspace');
    });

    it('should verify annotation Group Type property for placed Polygon Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 0)).toBe('polygonWorkspace');
    });

    it('should verify annotation Label property for placed Polygon Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 0, 0)).toBe('Polygon Workspace 1');
    });

    it('should verify annotation Drawing Id property for placed Polygon Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 0)).toBe(drawingId);
    });

    it('should verify annotation Detail Scale property for placed Polygon Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetWorkspaceDetailScale('name', 0, 0)).toBe('1/8" = 1\'');
    });
  });

  describe('Draw Polygon Workspace annotation and verify CUSTOM annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord200, CoordinatesResources.XCoord250, CoordinatesResources.XCoord250, CoordinatesResources.XCoord200];
      const yArray = [CoordinatesResources.YCoord200, CoordinatesResources.YCoord200, CoordinatesResources.YCoord500, CoordinatesResources.YCoord595];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, 'endRun');
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', '1/16" = 1\'');
      await browser.sleep(500);
    });

    it('should verify annotation ID property for placed Polygon Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 0)).toBeDefined()
    });

    it('should verify annotation Type property for placed Polygon Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 0)).toBe('polygonWorkspace');
    });

    it('should verify annotation Group Type property for placed Polygon Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 0)).toBe('polygonWorkspace');
    });

    it('should verify annotation Label property for placed Polygon Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 1, 0)).toBe('customPolyWS');
    });

    it('should verify annotation Drawing Id property for placed Polygon Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId',1, 0)).toBe(drawingId);
    });

    it('should verify annotation Detail Scale property for placed Polygon Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetWorkspaceDetailScale('name', 1, 0)).toBe('1/16" = 1\'');
    });
  });

  describe('Draw a second Polygon Workspace annotation and verify DEFAULT annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord495, CoordinatesResources.XCoord550, CoordinatesResources.XCoord550, CoordinatesResources.XCoord495];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85, CoordinatesResources.YCoord595, CoordinatesResources.YCoord500];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, 'endRun');
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await browser.sleep(500);
    });

    it('should verify annotation Label property for SECOND placed Polygon Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 2, 0)).toBe('Polygon Workspace 2');
    });
  }); 

});
