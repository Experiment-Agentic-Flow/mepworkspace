import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw annotation in workspace with custom detail scale with and verify properties of those annotations', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _stateHandler = new StateHandler();
  const _workspaceHelper = new WorkspaceHelper();

  beforeAll(async () => {
    const projectName = 'LCC Automation';
    const drawingName = 'AutoCountDrawingPDF.pdf';
    const scale = '1/4" = 1\'';

    const xArray = [CoordinatesResources.XCoord300, CoordinatesResources.XCoord700];
    const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord500];

    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
    await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
    await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'Rect WS', '1/8" = 1\'');
    await browser.sleep(1500);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw Rectangular annotation in Rectangular Workspace and verify annotation properties honor detail scale', () => {
    beforeAll(async () => {
      const xArray0 = [CoordinatesResources.XCoord350, CoordinatesResources.XCoord450];
      const yArray0 = [CoordinatesResources.YCoord125, CoordinatesResources.YCoord200];
      const xArray1 = [CoordinatesResources.XCoord850, CoordinatesResources.XCoord950];
      const yArray1 = [CoordinatesResources.YCoord125, CoordinatesResources.YCoord200];

      //draws Annotation inside workspace
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangle', 'clickAndDrag', xArray0, yArray0, false);
      //draws Annotation outside workspace
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangle', 'clickAndDrag', xArray1, yArray1, false);
    });

    it('should verify Area property for Rectangle annotation drawn INSIDE Rectangular Workspace honors workspace scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 1, 0)).toBe(728.62);
    });

    it('should verify LENGTH property for Rectangle annotation drawn INSIDE Rectangular Workspace honors workspace scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 1, 0)).toBe(109.09);
    });

    it('should verify Area property for Rectangle annotation drawn OUTSIDE Rectangular Workspace honors drawing scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 2, 0)).toBe(182.16);
    });

    it('should verify LENGTH property for Rectangle annotation drawn OUTSIDE Rectangular Workspace honors drawing scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 2, 0)).toBe(54.55);
    });

    it('should verify AREA property for Rectangle annotation drawn INSIDE Rectangular Workspace does not equal Rectangle drawn OUTSIDE workspace ', async () => {
      const annotationOutsideRectangularWS = _stateHandler.GetAnnotationPropertyValue('area', 2, 0);
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 1, 0)).not.toBe(annotationOutsideRectangularWS);
    });

    it('should verify LENGTH property for Rectangle annotation drawn INSIDE Rectangular Workspace does not equal Rectangle drawn OUTSIDE workspace ', async () => {
      const annotationOutsideRectangularWS = _stateHandler.GetAnnotationPropertyValue('length', 2, 0);
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 1, 0)).not.toBe(annotationOutsideRectangularWS);
    });
  });

  describe('Draw Circle annotation in Rectangular Workspace and verify annotation properties honor detail scale', () => {
    beforeAll(async () => {
      const xArray0 = [CoordinatesResources.XCoord500, CoordinatesResources.XCoord550];
      const yArray0 = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord300];
      const xArray1 = [CoordinatesResources.XCoord850, CoordinatesResources.XCoord900];
      const yArray1 = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord300];

      //draws Annotation inside workspace
      await _annotationDrawHelper.DrawAnyBasicAnnotation('circle', 'clickAndDrag', xArray0, yArray0, false);
      //draws Annotation outside workspace
      await _annotationDrawHelper.DrawAnyBasicAnnotation('circle', 'clickAndDrag', xArray1, yArray1, false);
    });

    it('should verify Area property for Circle annotation drawn INSIDE Rectangular Workspace honors workspace scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 3, 0)).toBe(763.01);
    });

    it('should verify LENGTH property for Circle annotation drawn INSIDE Rectangular Workspace honors workspace scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 3, 0)).toBe(97.9198);
    });

    it('should verify Area property for Circle annotation drawn OUTSIDE Rectangular Workspace honors drawing scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 4, 0)).toBe(190.75);
    });

    it('should verify LENGTH property for Circle annotation drawn OUTSIDE Rectangular Workspace honors drawing scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 4, 0)).toBe(48.9599);
    });

    it('should verify AREA property for Circle annotation drawn INSIDE Rectangular Workspace does not equal Rectangle drawn OUTSIDE workspace ', async () => {
      const annotationOutsideRectangularWS = _stateHandler.GetAnnotationPropertyValue('area', 4, 0);
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 3, 0)).not.toBe(annotationOutsideRectangularWS);
    });

    it('should verify LENGTH property for Circle annotation drawn INSIDE Rectangular Workspace does not equal Rectangle drawn OUTSIDE workspace ', async () => {
      const annotationOutsideRectangularWS = _stateHandler.GetAnnotationPropertyValue('length', 4, 0);
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 3, 0)).not.toBe(annotationOutsideRectangularWS);
    });
  });

  describe('Draw Dimension annotation in Rectangular Workspace and verify annotation properties honor detail scale', () => {
    beforeAll(async () => {
      const xArray0 = [CoordinatesResources.XCoord350, CoordinatesResources.XCoord350];
      const yArray0 = [CoordinatesResources.YCoord250, CoordinatesResources.YCoord500];
      const xArray1 = [CoordinatesResources.XCoord800, CoordinatesResources.XCoord800];
      const yArray1 = [CoordinatesResources.YCoord250, CoordinatesResources.YCoord500];

      //draws Annotation inside workspace
      await _annotationDrawHelper.DrawAnyBasicAnnotation('dimension', 'click', xArray0, yArray0, false);
      //draws Annotation outside workspace
      await _annotationDrawHelper.DrawAnyBasicAnnotation('dimension', 'click', xArray1, yArray1, false);
    });

    it('should verify LENGTH property for Dimension annotation drawn INSIDE Rectangular Workspace honors workspace scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 5, 1)).toBe(77.82);
    });

    it('should verify LENGTH property for Dimension annotation drawn OUTSIDE Rectangular Workspace honors drawing scale', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 6, 1)).toBe(38.91);
    });

    it('should verify LENGTH property for Dimension annotation drawn INSIDE Rectangular Workspace does not equal Rectangle drawn OUTSIDE workspace ', async () => {
      const annotationOutsideRectangularWS = _stateHandler.GetAnnotationPropertyValue('length', 6, 0);
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 5, 1)).not.toBe(annotationOutsideRectangularWS);
    });
  });
});
