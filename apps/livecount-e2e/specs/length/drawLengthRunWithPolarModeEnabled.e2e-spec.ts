import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { UserSettingsHelper } from '../../helpers/graphicalTakeoffSettings/userSettings.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Length Run with Polar Mode enabled and verify annotation placement', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _userSettingsHelper = new UserSettingsHelper();
  
  const projectName = 'LCC Automation';
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw two additional segments via Add to Run and verify properties of each additional point and segment placed', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord200, CoordinatesResources.XCoord350];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord150];

      await _userSettingsHelper.OpenUserSettingsSelectPolarAngleReturnToCanvas(7);
      await browser.sleep(7000);
      await _annotationDrawHelper.DrawAnnotationWithPolarMode('length', xArray, yArray, 'endRun')
    });
    
    it('should draw Rectangular Workspace annotation with DEFAULT settings and Delete by shift delete keys - verify green toaster', () => {
    //expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });

  });





});
