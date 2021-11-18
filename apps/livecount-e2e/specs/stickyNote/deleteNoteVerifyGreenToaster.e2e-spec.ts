import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { ToastMessagePage } from '../../page-models/toastMessage.page';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { NoteHelper } from '../../helpers/note/note.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Delete Note annotation and verify green toaster', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _toastMessagePage = new ToastMessagePage();
  const _contextMenuHelper = new ContextMenuHelper();
  const _noteHelper = new NoteHelper();

  beforeAll(async () => {
    const projectName = 'LCC Automation'
    const drawingName = 'AutoCountDrawingPDF.pdf';
    const scale = '1/8" = 1\'';

    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
    await browser.sleep(1500);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Delete Note annotation with Shift Delete keys - verify green toaster', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000];
      const yArray = [CoordinatesResources.YCoord85];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('note', 'click', xArray, yArray, false);
      await _noteHelper.SelectNoteUpdateNoteText(xArray[0], yArray[0], 'Custom Text');
      await _annotationHelper.deleteAnnotationWithShiftDelete(xArray[0], yArray[0]);
      await browser.sleep(500);
    });
    
    it('should Delete note annotation by shift delete keys - verify green toaster', () => {
    expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });

  describe('Delete Note annotation with Delete key - verify green toaster', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000];
      const yArray = [CoordinatesResources.YCoord150];
  
      await _annotationDrawHelper.DrawAnyBasicAnnotation('note', 'click', xArray, yArray, false);
      await _noteHelper.SelectNoteUpdateNoteText(xArray[0], yArray[0], 'Custom Text');
      await _annotationHelper.deleteAnnotationWithDeleteKey(xArray[0], yArray[0]);
      await browser.sleep(500);
    });
    
    it('should Delete note annotation by delete key - verify green toaster', async() => {
    expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });

  describe('Delete Note annotation with Right Click - verify green toaster', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000];
      const yArray = [CoordinatesResources.YCoord300];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('note', 'click', xArray, yArray, false);
      await _noteHelper.SelectNoteUpdateNoteText(xArray[0], yArray[0], 'Custom Text');
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', xArray[0], yArray[0], 'delete');
      await browser.sleep(500);
    });

    it('should Delete note annotation by right click - verify green toaster', async() => {
    expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });
});