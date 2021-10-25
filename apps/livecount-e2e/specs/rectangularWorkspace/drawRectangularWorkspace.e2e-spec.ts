import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Rectangular Workspace annotation and verify annotation properties', () => {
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

  describe('Draw Rectangular Workspace annotation and verify DEFAULT annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord85, CoordinatesResources.XCoord500];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord500];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await browser.sleep(1500);
    });

    it('should verify annotation Area property for placed Rectangular Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 0, 0)).toBe(16688.22);
    });

    it('should verify annotation Length property for placed Rectangular Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 0)).toBe(516.73);
    });

    it('should verify annotation Type property for placed Rectangular Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 0)).toBe('rectangleWorkspace');
    });

    it('should verify annotation Group Type property for placed Rectangular Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 0)).toBe('rectangleWorkspace');
    });

    it('should verify annotation Label property for placed Rectangular Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 0, 0)).toBe('Workspace 1');
    });

    it('should verify annotation Drawing Id property for placed Rectangular Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 0)).toBe(drawingId);
    });

    it('should verify annotation Detail Scale property for placed Rectangular Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetWorkspaceDetailScale('name', 0, 0)).toBe('1/8" = 1\'');
    });
  });

  describe('Draw Rectangular Workspace annotation and verify CUSTOM annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord200];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', '1/16" = 1\'');
      await browser.sleep(500);
    });

    it('should verify annotation Area property for placed Rectangular Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 1, 0)).toBe(1937.96);
    });

    it('should verify annotation Length property for placed Rectangular Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 1, 0)).toBe(186.77);
    });

    it('should verify annotation Type property for placed Rectangular Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 0)).toBe('rectangleWorkspace');
    });

    it('should verify annotation Group Type property for placed Rectangular Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 0)).toBe('rectangleWorkspace');
    });

    it('should verify annotation Label property for placed Rectangular Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 1, 0)).toBe('customRectWS');
    });

    it('should verify annotation Drawing Id property for placed Rectangular Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId',1, 0)).toBe(drawingId);
    });

    it('should verify annotation Detail Scale property for placed Rectangular Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _stateHandler.GetWorkspaceDetailScale('name', 1, 0)).toBe('1/16" = 1\'');
    });
  });

  describe('Draw a second Rectangular Workspace annotation and verify DEFAULT annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord550, CoordinatesResources.XCoord700];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord200];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await browser.sleep(500);
    });

    it('should verify annotation Label property for SECOND placed Rectangular Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 2, 0)).toBe('Workspace 2');
    });
  }); 

});
