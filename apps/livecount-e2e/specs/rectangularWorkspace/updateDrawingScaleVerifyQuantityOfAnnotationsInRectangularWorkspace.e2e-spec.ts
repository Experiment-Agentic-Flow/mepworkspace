import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { DrawingScaleHelper } from '../../helpers/drawingScale/drawingScale.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Update Drawing Scale when Workspace Contains Annotations and verify properties of those annotations', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _drawingScaleHelper = new DrawingScaleHelper();
  const _stateHandler = new StateHandler();
  const _workspaceHelper = new WorkspaceHelper();

  const workspaceAnnotationId = _stateHandler.GetAnnotationPropertyValue('id', 0, 0);

  beforeAll(async () => {
    const projectName = 'LCC Automation';
    const drawingName = 'AutoCountDrawingPDF.pdf';
    const scale = '1/4" = 1\'';

    const xArray = [CoordinatesResources.XCoord85, CoordinatesResources.XCoord1000];
    const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord1000];

    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
    await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
    await _workspaceHelper.DefineWorkspaceOnCreation('default');
    await browser.sleep(1500);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw Rectangular annotation in Rectangular Workspace and verify annotation properties following drawing scale change', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord200];
      const scale = '1/8" = 1\'';

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangle', 'clickAndDrag', xArray, yArray, false);
      await _drawingScaleHelper.ChangeActiveDrawingScale(scale);
    });

    it('should verify annotation AREA property for Rectangle contained in Rectangular Workspace is not modified following drawing scale change', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 1, 0)).toBe(242.87);
    });

    it('should verify annotation LENGTH property for Rectangle contained in Rectangular Workspace is not modified following drawing scale change', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 1, 0)).toBe(62.34);
    });

    it('should verify annotation WORKSPACE ID property for Rectangle contained in Rectangular Workspace following drawing scale change', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('workspaceId', 1, 0)).toBe(workspaceAnnotationId);
    });
  });

  describe('Draw Circle annotation in Workspace and verify annotation properties following drawing scale change', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord250, CoordinatesResources.XCoord300];
      const yArray = [CoordinatesResources.YCoord250, CoordinatesResources.YCoord300];
      const scale = '1/16" = 1\'';

      await _annotationDrawHelper.DrawAnyBasicAnnotation('circle', 'clickAndDrag', xArray, yArray, false);
      await _drawingScaleHelper.ChangeActiveDrawingScale(scale);
    });

    it('should verify annotation AREA property for Circle contained in Rectangular Workspace is not modified following drawing scale change', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 2, 0)).toBe(190.75);
    });

    it('should verify annotation LENGTH property for Circle contained in Rectangular Workspace is not modified following drawing scale change', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 2, 0)).toBe(48.9599);
    });

    it('should verify annotation WORKSPACE ID property for Circle contained in Rectangular Workspace is not modified following drawing scale change', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('workspaceId', 2, 0)).toBe(workspaceAnnotationId);
    });
  });

  describe('Draw Dimension annotation in Workspace and verify annotation properties following drawing scale change', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord500, CoordinatesResources.XCoord700];
      const yArray = [CoordinatesResources.YCoord500, CoordinatesResources.YCoord500];
      const scale = '1/32" = 1\'';

      await _annotationDrawHelper.DrawAnyBasicAnnotation('dimension', 'click', xArray, yArray, false);
      await _drawingScaleHelper.ChangeActiveDrawingScale(scale);
    });

    it('should verify annotation LENGTH property for Dimension contained in Rectangular Workspace is not modified following drawing scale change', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 3, 1)).toBe(31.13);
    });

    it('should verify annotation WORKSPACE ID property for Dimension contained in Rectangular Workspace is not modified following drawing scale change', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('workspaceId', 3, 0)).toBe(workspaceAnnotationId);
    });
  });
});
