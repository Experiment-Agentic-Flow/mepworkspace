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
  
  const projectName = 'LCC Automation';
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw Rectangular Workspace annotation with CALIBRATE SCALE and verify annotation properties', () => {
    beforeAll(async () => {
      const xArrayRectangularWS = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200];
      const yArrayRectangularWS = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord150];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArrayRectangularWS, yArrayRectangularWS, false);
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
      const xArrayRectangularWS = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200];
      const yArrayRectangularWS = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord300];
      const xArrayLength = [CoordinatesResources.XCoord950, CoordinatesResources.XCoord1000];
      const yArrayLength = [CoordinatesResources.YCoord200, CoordinatesResources.YCoord200];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArrayRectangularWS, yArrayRectangularWS, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, yArrayRectangularWS);
<<<<<<< HEAD
      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArrayLength, yArrayLength,'endRun');
=======
      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArrayLength, yArrayLength, false);
>>>>>>> develop

      await browser.sleep(500);
    });

    it('should verify Length property for Length annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('length', 2, 1)).toBe(2.24);
    });
  });

  describe('Draw Rectangular annotation in CALIBRATED Rectangular Workspace annotation and verify annotation properties', () => {
    beforeAll(async () => {
      const xArrayRectangularWS = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200];
      const yArrayRectangularWS = [CoordinatesResources.YCoord400, CoordinatesResources.YCoord600];
      const xArrayRectangular = [CoordinatesResources.XCoord950, CoordinatesResources.XCoord1000];
      const yArrayRectangular = [CoordinatesResources.YCoord500, CoordinatesResources.YCoord595];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArrayRectangularWS, yArrayRectangularWS, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
<<<<<<< HEAD
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, yArrayRectangularWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangle', 'clickAndDrag', xArrayRectangular, yArrayRectangular);
=======
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, xArrayRectangularWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangle', 'clickAndDrag', xArrayRectangular, yArrayRectangular, false);
>>>>>>> develop

      await browser.sleep(1500);
    });

    it('should verify Area property for Rectangle annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 4, 0)).toBe(8.26);
    });

    it('should verify Length property for Rectangle annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 4, 0)).toBe(12.09);
    });
  });

  describe('Draw Circle annotation in CALIBRATED Rectangular Workspace annotation and verify annotation properties', () => {
    beforeAll(async () => {
      const xArrayRectangularWS = [CoordinatesResources.XCoord400, CoordinatesResources.XCoord600];
      const yArrayRectangularWS = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord250];
      const xArrayCircle = [CoordinatesResources.XCoord450, CoordinatesResources.XCoord500];
      const yArrayCircle = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord150];
      
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArrayRectangularWS, yArrayRectangularWS, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
<<<<<<< HEAD
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, yArrayRectangularWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('circle', 'clickAndDrag', xArrayCircle, yArrayCircle);
=======
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, xArrayRectangularWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('circle', 'clickAndDrag', xArrayCircle, yArrayCircle, false);
>>>>>>> develop

      await browser.sleep(1500);
    });

    it('should verify Area property for Circle annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 6, 0)).toBe(26.11);
    });

    it('should verify LENGTH property for Circle annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 6, 0)).toBe(18.1152);
    });
  });

  describe('Draw Dimension annotation in CALIBRATED Rectangular Workspace annotation and verify annotation properties', () => {
    beforeAll(async () => {
      const xArrayRectangularWS = [CoordinatesResources.XCoord300, CoordinatesResources.XCoord500];
      const yArrayRectangularWS = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord500];
      const xArrayDimension = [CoordinatesResources.XCoord350, CoordinatesResources.XCoord400];
      const yArrayDimension = [CoordinatesResources.YCoord400, CoordinatesResources.YCoord400];
      
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArrayRectangularWS, yArrayRectangularWS, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
<<<<<<< HEAD
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, yArrayRectangularWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('dimension', 'click', xArrayDimension, yArrayDimension);
=======
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, xArrayRectangularWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('dimension', 'click', xArrayDimension, yArrayDimension, false);
>>>>>>> develop

      await browser.sleep(1500);
    });

    it('should verify LENGTH property for Dimension annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 8, 1)).toBe(2.65);
    });
  });

  describe('Draw Polygon annotation in CALIBRATED Rectangular Workspace annotation and verify annotation properties', () => {
    beforeAll(async () => {
      const xArrayRectangularWS = [CoordinatesResources.XCoord350, CoordinatesResources.XCoord600];
      const yArrayRectangularWS = [CoordinatesResources.YCoord500, CoordinatesResources.YCoord695];
      const xArrayPolygon = [CoordinatesResources.XCoord400, CoordinatesResources.XCoord450, CoordinatesResources.XCoord500];
      const yArrayPolygon = [CoordinatesResources.YCoord595, CoordinatesResources.YCoord595, CoordinatesResources.YCoord600];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArrayRectangularWS, yArrayRectangularWS, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, yArrayRectangularWS);
<<<<<<< HEAD
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygon', 'click', xArrayPolygon, yArrayPolygon, 'endRun');
=======
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygon', 'click', xArrayPolygon, yArrayPolygon, false);
>>>>>>> develop

      await browser.sleep(1500);
    });

    it('should verify Area property for Polygon annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 10, 0)).toBe(22.0408);
    });

    it('should verify Length property for Polygon annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 10, 0)).toBe(9.4462);
    });
  });

});
