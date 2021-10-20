import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Length annotation and verify annotation properties', () => {
    const _stateHandler = new StateHandler();
    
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
  
    describe('Draw a Single Segment Length Run and verify properties', () => {
        const groupId = _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0);
        const connectedLineId = _stateHandler.GetAnnotationPropertyValue('id', 0, 1);

        beforeAll(async () => {
            const xArray = [CoordinatesResources.XCoord85, CoordinatesResources.XCoord100];
            const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85];

            await new AnnotationDrawHelper().DrawAnyBasicAnnotation('length', 'click', xArray, yArray, 'endRun');
            await browser.sleep(500);
        });

        describe('STARTING POINT', () => {
            it('should verify annotation ID property for STARTING POINT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 0)).toBeDefined();
            });

            it('should verify annotation DRAWING ID property for STARTING POINT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 0)).toBe(drawingId);
            });
    
            it('should verify annotation GROUP TYPE property for STARTING POINT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 0)).toBe('connectedLine');
            });
    
            it('should verify annotation GROUP ID property for STARTING POINT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0)).toBe(groupId);
            });
    
            it('should verify annotation TYPE property for STARTING POINT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 0)).toBe('circle');
            });
    
            it('should verify annotation LENGTH property for STARTING POINT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 0)).toBe(0);
            });
    
            it('should verify annotation ATTACH property for STARTING POINT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 0, 0)).toBe('start');
            });
    
            it('should verify annotation CONNECTED LINE ID property for STARTING POINT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 0, 0)).toBe(connectedLineId);
            });
        });

        describe('LINE SEGMENT', () => {
            it('should verify annotation ID property for LINE SEGMENT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 1)).toBeDefined();
            });
    
            it('should verify annotation DRAWING ID property for LINE SEGMENT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 1)).toBe(drawingId);
            });
    
            it('should verify annotation GROUP TYPE property for for LINE SEGMENT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 1)).toBe('connectedLine');
            });
    
            it('should verify annotation GROUP ID property for LINE SEGMENT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 1)).toBe(groupId);
            });
    
            it('should verify annotation TYPE property for LINE SEGMENT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 1)).toBe('line');
            });
    
            it('should verify annotation LENGTH property for LINE SEGMENT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 1)).toBe(4.67);
            });
        });

        describe('ENDING POINT', () => {
            it('should verify annotation ID property for ENDING POINT insingle segment  length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 2)).toBeDefined();
            });
    
            it('should verify annotation DRAWING ID property for ENDING POINT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 2)).toBe(drawingId);
            });
    
            it('should verify annotation GROUP TYPE property for ENDING POINT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 2)).toBe('connectedLine');
            });
    
            it('should verify annotation GROUP ID property for ENDING POINT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 2)).toBe(groupId);
            });
    
            it('should verify annotation TYPE property for ENDING POINT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 2)).toBe('circle');
            });
    
            it('should verify annotation LENGTH property for ENDING POINT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 2)).toBe(0);
            });
    
            it('should verify annotation ATTACH property for ENDING POINT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 2, 0)).toBe('end');
            });
    
            it('should verify annotation CONNECTED LINE ID property for ENDING POINT in single segment length run', async () => {
                expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 2, 0)).toBe(connectedLineId);
            });
        });
    });
  
    describe('Draw a Two Segment Length Run and verify properties', () => {
        const groupId = _stateHandler.GetAnnotationPropertyValue('groupId', 1, 0);
        const connectedLineId1 = _stateHandler.GetAnnotationPropertyValue('id', 1, 1);
        const connectedLineId2 = _stateHandler.GetAnnotationPropertyValue('id', 1, 3);

        beforeAll(async () => {
            const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200, CoordinatesResources.XCoord350];
            const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

            await new AnnotationDrawHelper().DrawAnyBasicAnnotation('length', 'click', xArray, yArray, 'endRun');
            await browser.sleep(500);
        });
    
        describe('STARTING POINT', () => {
            it('should verify annotation ID property for STARTING POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 0)).toBeDefined();
            });

            it('should verify annotation DRAWING ID property for STARTING POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 0)).toBe(drawingId);
            });
    
            it('should verify annotation GROUP TYPE property for STARTING POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 0)).toBe('connectedLine');
            });

            it('should verify annotation GROUP ID property for STARTING POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 0)).toBe(groupId);
            });
    
            it('should verify annotation TYPE property for STARTING POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 0)).toBe('circle');
            });
    
            it('should verify annotation LENGTH property for STARTING POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('length', 1, 0)).toBe(0);
            });
    
            it('should verify annotation ATTACH property for STARTING POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationConnectionIds('attach', 1, 0, 0)).toBe('start');
            });
    
            it('should verify annotation CONNECTED LINE ID property for STARTING POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 1, 0, 0)).toBe(connectedLineId1);
            });
        });

        describe('FIRST LINE SEGMENT', () => {
            it('should verify annotation ID property for FIRST LINE SEGMENT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 1)).toBeDefined();
            });
    
            it('should verify annotation DRAWING ID property for FIRST LINE SEGMENT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 1)).toBe(drawingId);
            });
    
            it('should verify annotation GROUP TYPE property for FIRST LINE SEGMENT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 1)).toBe('connectedLine');
            });
    
            it('should verify annotation GROUP ID property for FIRST LINE SEGMENT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 1)).toBe(groupId);
            });
    
            it('should verify annotation TYPE property for FIRST LINE SEGMENTT in TWO segmentlength run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 1)).toBe('line');
            });
    
            it('should verify annotation LENGTH property for FIRST LINE SEGMENT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('length', 1, 1)).toBe(31.13);
            });
        });

        describe('INTERIOR POINT', () => {
            it('should verify annotation ID property for INTERIOR POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 2)).toBeDefined();
            });

            it('should verify annotation DRAWING ID property for INTERIOR POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 2)).toBe(drawingId);
            });
    
            it('should verify annotation GROUP TYPE property for INTERIOR POINT in two segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 2)).toBe('connectedLine');
            });
            it('should verify annotation GROUP ID property for INTERIOR POINT in two segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 2)).toBe(groupId);
            });
    
            it('should verify annotation TYPE property for INTERIOR POINT in length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 2)).toBe('circle');
            });
    
            it('should verify annotation LENGTH property for INTERIOR POINT in length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('length', 1, 2)).toBe(0);
            });
    
            it('should verify annotation ATTACH property 1 for INTERIOR POINT in length run', async () => {
                expect(await _stateHandler.GetAnnotationConnectionIds('attach', 1, 2, 0)).toBe('end');
            });

            it('should verify annotation ATTACH property 2 for INTERIOR POINT in length run', async () => {
                expect(await _stateHandler.GetAnnotationConnectionIds('attach', 1, 2, 1)).toBe('start');
            });
    
            it('should verify annotation CONNECTED LINE ID 1 property for INTERIOR POINT in length run', async () => {
                expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 1, 2, 0)).toBe(connectedLineId1);
            });

            it('should verify annotation CONNECTED LINE ID 2 property for INTERIOR POINT in length run', async () => {
                expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 1, 2, 1)).toBe(connectedLineId2);
            });
        });

        describe('SECOND LINE SEGMENT', () => {
            it('should verify annotation ID property for SECOND LINE SEGMENT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 3)).toBeDefined();
            });
    
            it('should verify annotation DRAWING ID property for SECOND LINE SEGMENT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 3)).toBe(drawingId);
            });
    
            it('should verify annotation GROUP TYPE property for SECOND LINE SEGMENT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 3)).toBe('connectedLine');
            });
    
            it('should verify annotation GROUP ID property for FIRSECONDST LINE SEGMENT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 3)).toBe(groupId);
            });
    
            it('should verify annotation TYPE property for SECOND LINE SEGMENTT in TWO segmentlength run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 3)).toBe('line');
            });
    
            it('should verify annotation LENGTH property for SECOND LINE SEGMENT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('length', 1, 3)).toBe(46.69);
            });
        });

        describe('ENDING POINT', () => {
            it('should verify annotation ID property for ENDING POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 4)).toBeDefined();
            });

            it('should verify annotation DRAWING ID property for ENDING POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 4)).toBe(drawingId);
            });
    
            it('should verify annotation GROUP TYPE property for ENDING POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 4)).toBe('connectedLine');
            });

            it('should verify annotation GROUP ID property for ENDING POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 4)).toBe(groupId);
            });
    
            it('should verify annotation TYPE property for ENDING POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 4)).toBe('circle');
            });
    
            it('should verify annotation LENGTH property for ENDING POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationPropertyValue('length', 1, 4)).toBe(0);
            });
    
            it('should verify annotation ATTACH property for ENDING POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationConnectionIds('attach', 1, 4, 0)).toBe('end');
            });
    
            it('should verify annotation CONNECTED LINE ID property for ENDING POINT in TWO segment length run', async () => {
                expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 1, 4, 0)).toBe(connectedLineId1);
            });
        });
    }); 
  });
  