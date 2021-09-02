import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Rectangular Workspace annotation with CALIBRATE SCALE and verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _stateHandler = new StateHandler();
  const _workspaceHelper = new WorkspaceHelper();
  const distance = 15;
  
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewEstimateSetActiveDrawingScaleCanvas(drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw Rectangular Workspace annotation with CALIBRATE SCALE and verify annotation properties', () => {
    beforeAll(async () => {

      const xArrayRectangularWS = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200];
      const yArrayRectangularWS = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord150];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArrayRectangularWS, yArrayRectangularWS);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, yArrayRectangularWS);

      await browser.sleep(1500);
    });

    it('should verify annotation Screen Length from Detail Scale property for placed Rectangular Workspace annotation with CALIBRATE SCALE', async () => {
      expect(await _stateHandler.GetWorkspaceDetailScale('screenLength', 0, 0)).toBe(1);
    });

    it('should verify annotation Drawing Length from Detail Scale property for placed Rectangular Workspace annotation with CALIBRATE SCALE', async () => {
      expect(await _stateHandler.GetWorkspaceDetailScale('drawingLength', 0, 0)).toBe(1.83);
    });

    it('should verify annotation Name from Detail Scale property for placed Rectangular Workspace annotation with CALIBRATE SCALE', async () => {
      expect(await _stateHandler.GetWorkspaceDetailScale('name', 0, 0)).toBe('0.55" = 1\'');
    });
  });

  describe('Draw Length annotation in CALIBRATED Rectangular Workspace annotation and verify annotation properties', () => {
    beforeAll(async () => {

      const xArrayRectangularWS = [CoordinatesResources.XCoord500, CoordinatesResources.XCoord700];
      const yArrayRectangularWS = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord150];
      const xArrayLength = [CoordinatesResources.XCoord500, CoordinatesResources.XCoord600];
      const yArrayLength = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArrayRectangularWS, yArrayRectangularWS);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, yArrayRectangularWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArrayLength, yArrayLength);

      await browser.sleep(1500);
    });

    it('should verify Length property for Length annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('length', 1, 1)).toBe(7.12);
    });
  });

  describe('Draw Rectangular annotation in CALIBRATED Rectangular Workspace annotation and verify annotation properties', () => {
    beforeAll(async () => {
      const xArrayRectangularWS = [CoordinatesResources.XCoord800, CoordinatesResources.XCoord1000];
      const yArrayRectangularWS = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord200];
      const xArrayRectangular = [CoordinatesResources.XCoord800, CoordinatesResources.XCoord900];
      const yArrayRectangular = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord200];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArrayRectangularWS, yArrayRectangularWS);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, xArrayRectangularWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangle', 'clickAndDrag', xArrayRectangular, yArrayRectangular);

      await browser.sleep(1500);
    });

    it('should verify Area property for Rectangle annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 2, 0)).toBe(968.98);
    });

    it('should verify Length property for Rectangle annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 2, 0)).toBe(124.51);
    });
  });

  describe('Draw Circle annotation in CALIBRATED Rectangular Workspace annotation and verify annotation properties', () => {
    beforeAll(async () => {
      const xArrayRectangularWS = [CoordinatesResources.XCoord300, CoordinatesResources.XCoord500];
      const yArrayRectangularWS = [CoordinatesResources.YCoord200, CoordinatesResources.YCoord400];
      const xArrayCircle = [CoordinatesResources.XCoord400, CoordinatesResources.XCoord450];
      const yArrayCircle = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord400];
      
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArrayRectangularWS, yArrayRectangularWS);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, xArrayRectangularWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('circle', 'clickAndDrag', xArrayCircle, yArrayCircle);

      await browser.sleep(1500);
    });

    it('should verify Area property for Circle annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 3, 0)).toBe(3875.91);
    });

    it('should verify LENGTH property for Circle annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 3, 0)).toBe(249.03);
    });
  });

  describe('Draw Dimension annotation in CALIBRATED Rectangular Workspace annotation and verify annotation properties', () => {
    beforeAll(async () => {
    const xArrayRectangularWS = [CoordinatesResources.XCoord600, CoordinatesResources.XCoord900];
      const yArrayRectangularWS = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord500];
      const xArrayDimension = [CoordinatesResources.XCoord700, CoordinatesResources.XCoord800];
      const yArrayDimension = [CoordinatesResources.YCoord400, CoordinatesResources.YCoord500];
      
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArrayRectangularWS, yArrayRectangularWS);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, xArrayRectangularWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('dimension', 'click', xArrayDimension, yArrayDimension);

      await browser.sleep(1500);
    });

    it('should verify LENGTH property for Dimension annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 4, 0)).toBe(44.02);
    });
  });

});
