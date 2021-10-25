import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Freehand Highlighter and verify annotation properties', () => {
  const _stateHandler = new StateHandler();
  const _annotationHelper = new AnnotationHelper();

  const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);
  const projectName = 'LCC Automation'
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Verify annotation group properties for NON-DISCONNECTED Freehand Highlighter ', () => {

    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord150, CoordinatesResources.XCoord500];
      const yArray = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord150];

      await new AnnotationDrawHelper().DrawAnyBasicAnnotation('freehandHighlighter', 'clickAndDrag', xArray, yArray, true);
      await browser.sleep(1000);
    });

    it('should verify annotation Drawing ID property for Non-Disconnected Freehand Highlighter annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 0)).toBe(drawingId);
    });

    it('should verify annotation Group ID property for Non-Disconnected Freehand Highlighter annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0)).toBeDefined();
    });

    it('should verify annotation Group Type property for Non-Disconnected Freehand Highlighter annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 0)).toBe('highlighter');
    });

    it('should verify annotation Highlighter Path property for Non-Disconnected Freehand Highlighter annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('highlighterPath', 0, 0)).toBeDefined();
    });

    it('should verify annotation Id property for Non-Disconnected Freehand Highlighter annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 0)).toBeDefined();
    });

    it('should verify annotation Type property for Non-Disconnected Freehand Highlighter annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 0)).toBe('path');
    });
  });

  describe('Verify annotation group properties for DISCONNECTED Freehand Highlighter ', () => {
    const groupId = _stateHandler.GetAnnotationPropertyValue('groupId', 1, 0);
    const freehandHighlighter1Id = _stateHandler.GetAnnotationPropertyValue('id', 1, 0);

    beforeAll(async () => {
      const xArray0 = [CoordinatesResources.XCoord200, CoordinatesResources.XCoord500];
      const yArray0 = [CoordinatesResources.YCoord200, CoordinatesResources.YCoord200];
      const xArray1 = [CoordinatesResources.XCoord300, CoordinatesResources.XCoord500];
      const yArray1 = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord300];

      await new AnnotationDrawHelper().DrawAnyBasicAnnotation('freehandHighlighter', 'clickAndDrag', xArray0, yArray0, true);
      await _annotationHelper.moveMouseToXYCoordsLeftClick(xArray1, yArray1);
      await _annotationHelper.endRun();
      await browser.sleep(1000);
    });

    describe('Disconnected Freehand Highlighter Annotation 1', () => {
        it('should verify annotation Type property for Disconnected Freehand Highlighter annotation', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 0)).toBe(drawingId);
        });

        it('should verify annotation Group ID property for Disconnected Freehand Highlighter annotation', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 0)).toBeDefined();
        });

        it('should verify annotation Group Type property for Disconnected Freehand Highlighter annotation', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 0)).toBe('highlighter');
        });

        it('should verify annotation Highlighter Path property for Disconnected Freehand Highlighter annotation', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('highlighterPath', 1, 0)).toBeDefined();
        });

        it('should verify annotation Id property for Disconnected Freehand Highlighter annotation', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 0)).toBeDefined();
        });

        it('should verify annotation Type property for Disconnected Freehand Highlighter annotation', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 0)).toBe('path');
        });
    });

    describe('Disconnected Freehand Highlighter Annotation 2', () => {
        it('should verify annotation Type property for Disconnected Freehand Highlighter annotation', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 1)).toBe(drawingId);
        });

        it('should verify annotation Group ID property for Disconnected Freehand Highlighter annotation', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 1)).toBe(groupId);
        });

        it('should verify annotation Group Type property for Disconnected Freehand Highlighter annotation', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 1)).toBe('highlighter');
        });

        it('should verify annotation Highlighter Path property for Disconnected Freehand Highlighter annotation', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('highlighterPath', 1, 1)).toBeDefined();
        });

        it('should verify annotation Id property for Disconnected Freehand Highlighter annotation', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 1)).not.toBe(freehandHighlighter1Id);
        });

        it('should verify annotation Type property for Disconnected Freehand Highlighter annotation', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 1)).toBe('path');
        });
    });
  });
});
