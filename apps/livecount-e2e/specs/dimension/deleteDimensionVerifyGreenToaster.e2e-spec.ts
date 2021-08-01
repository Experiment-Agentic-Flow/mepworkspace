import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';
import { AnnotationDeleteHelper } from '../../helpers/annotationDelete/annotationDelete.helper';

describe('Delete Dimension annotation - verify green toaster', () => {
  const _stateHandler = new StateHandler();
  const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const xArrayByShiftDelete = [CoordinatesResources.XCoord495, CoordinatesResources.XCoord500];
  const yArrayByShiftDelete = [CoordinatesResources.YCoord500, CoordinatesResources.YCoord595];
  const xArrayByDelete = [CoordinatesResources.XCoord695, CoordinatesResources.XCoord700];
  const yArrayByDelete = [CoordinatesResources.YCoord600, CoordinatesResources.YCoord695];

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewEstimateSetActiveDrawingScaleCanvas(drawingName, scale);
    await new AnnotationDrawHelper().DrawAnyBasicAnnotation('dimension', 'click', xArrayByShiftDelete, yArrayByShiftDelete);
    await new AnnotationDrawHelper().DrawAnyBasicAnnotation('dimension', 'click', xArrayByDelete, yArrayByDelete);
    await browser.sleep(1000);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  it('should Delete dimension by shift delete keys - verify green toaster',
    async() => {

      await new AnnotationDeleteHelper().deleteAnnotationByShiftDelete(495, 500);

      expect(await new AnnotationDeleteHelper().verifyDeleteDimensionByShiftDeleteVerifyGreenToaster()).toBe('Successfully deleted');

    });

    it('should Delete dimension by delete key - verify green toaster',
    async() => {

      await new AnnotationDeleteHelper().deleteAnnotationByDelete(695, 700);

      expect(await new AnnotationDeleteHelper().verifyDeleteDimensionByShiftDeleteVerifyGreenToaster()).toBe('Successfully deleted');

    });
});

