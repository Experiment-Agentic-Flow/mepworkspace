import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Length Run with Polar Mode enabled and verify annotation placement', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewEstimateSetActiveDrawingScaleCanvas(drawingName, scale);;
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw Length with 7.5 degree polar angle and verify annotation placement', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord150];

      await _annotationDrawHelper.DrawAnnotationWithPolarMode('length', xArray, yArray, 'endRun')

    });
    
    it('should draw Rectangular Workspace annotation with DEFAULT settings and Delete by shift delete keys - verify green toaster', () => {
    //expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });




  //draw with All Polar Angles

  it('should verify annotation Length property for placed Dimension annotation', async () => {
    //expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 0)).toBe(30);
  });

  it('should verify annotation Type property for placed Dimension annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 0)).toBe('line');
  });

  it('should verify annotation Group Type property for placed Dimension annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 0)).toBe('dimensionLine');
  });

  it('should verify annotation Drawing Id property for placed Dimension annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 0)).toBe(drawingId);
  });
});
