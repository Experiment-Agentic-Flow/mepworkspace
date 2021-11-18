import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import { NoteHelper } from '../../helpers/note/note.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Note annotation and verify annotation properties', () => {
  const _createEstimateHelper = new CreateEstimateHelper();
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _noteHelper = new NoteHelper();
  const _stateHandler = new StateHandler();
  const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);

  const projectName = 'LCC Automation';
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const xArray = [CoordinatesResources.XCoord900];
  const yArray = [CoordinatesResources.YCoord85];

  beforeAll(async () => {
    await _createEstimateHelper.CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
    await _annotationDrawHelper.DrawAnyBasicAnnotation('note', 'click', xArray, yArray, false);
    await _noteHelper.SelectNoteUpdateNoteText(xArray[0], yArray[0], 'Custom Text');
    await browser.sleep(1000);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('should verify annotation group properties for Note annotation', () => {

    it('should verify annotation Type property for placed Note annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 0)).toBe('stickyNote');
    });

    it('should verify annotation Group Type property for placed Note annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 0)).toBe('stickyNote');
    });

    it('should verify annotation Drawing Id property for placed Note annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 0)).toBe(drawingId);
    });

    it('should verify annotation Text property for placed Note annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('text', 0, 0)).toBe('Custom Text');
    });

    it('should verify annotation Text Background Color property for placed Note annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('textBackgroundColor', 0, 0)).toBe('#ffff00');
    });

    it('should verify annotation Text Align property for placed Note annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('textAlign', 0, 0)).toBe('left');
    });

    it('should verify annotation Font Family Text property for placed Note annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('fontFamily', 0, 0)).toBe('Helvetica');
    });

    it('should verify annotation Font Size Text property for placed Note annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('fontSize', 0, 0)).toBe('18');
    });

  });
});
