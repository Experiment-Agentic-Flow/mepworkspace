import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Manual Count annotation and verify annotation properties', () => {
  const _stateHandler = new StateHandler();
  const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);
  const groupId = _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0);

  const projectName = 'LCC Automation'
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const xArray = [
    CoordinatesResources.XCoord85,
    CoordinatesResources.XCoord100,
    CoordinatesResources.XCoord150,
  ];
  const yArray = [
    CoordinatesResources.YCoord85,
    CoordinatesResources.YCoord85,
    CoordinatesResources.YCoord85,
  ];

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
    await new AnnotationDrawHelper().DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, 'endRun');
    await browser.sleep(500);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw a 3 point manual count annotation group and verify properties of FIRST point placed', () => {

    it('should verify annotation DRAWING ID property for FIRST placed manual Count point in annotation group', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 0)).toBe(drawingId);
    });

    it('should verify annotation GROUP ID property for FIRST placed manual Count point in annotation group', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0)).toBe(groupId);
    });

    it('should verify annotation GROUP TYPE property for FIRST placed manual Count point in annotation group', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 0)).toBe('pointGroup');
    });

    it('should verify annotation TYPE property for FIRST placed manual Count point in annotation group', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 0)).toBe('circle');
    });

    it('should verify annotation ID property for FIRST placed manual Count point in annotation group', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 0)).toBeDefined()
    });
  }); 

  describe('Draw a 3 point manual count annotation group and verify properties of SECOND point placed', () => {

    it('should verify annotation DRAWING ID property for SECOND placed manual Count point in annotation group', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 1)).toBe(drawingId);
    });

    it('should verify annotation GROUP ID property for SECOND placed manual Count point in annotation group', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 1)).toBe(groupId);
    });

    it('should verify annotation GROUP TYPE property for SECOND placed manual Count point in annotation group', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 1)).toBe('pointGroup');
    });

    it('should verify annotation TYPE property for SECOND placed manual Count point in annotation group', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 1)).toBe('circle');
    });

    it('should verify annotation ID property for SECOND placed manual Count point in annotation group', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 1)).toBeDefined()
    });
  }); 

  describe('Draw a 3 point manual count annotation group and verify properties of THIRD point placed', () => {

    it('should verify annotation DRAWING ID property for THIRD placed manual Count point in annotation group', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 2)).toBe(drawingId);
    });

    it('should verify annotation GROUP ID property for THIRD placed manual Count point in annotation group', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 2)).toBe(groupId);
    });

    it('should verify annotation GROUP TYPE property for THIRD placed manual Count point in annotation group', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 2)).toBe('pointGroup');
    });

    it('should verify annotation TYPE property for THIRD placed manual Count point in annotation group', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('type', 0,2)).toBe('circle');
    });

    it('should verify annotation ID property for THIRD placed manual Count point in annotation group', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 2)).toBeDefined()
    });
  }); 


});
