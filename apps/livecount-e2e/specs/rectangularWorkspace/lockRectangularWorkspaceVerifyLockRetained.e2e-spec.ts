import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { Estimate } from '../../../hcui-e2e/common/data-setup/estimates/estimate';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import { WorkspacePage } from '../../page-models/workspace.page';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Lock rectangular workspace then navigate to Drawings Page and verify lock reatined on return to canvas', () => {
  let _estimate: Estimate;
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _workspaceHelper = new WorkspaceHelper();
  const _workspacePage = new WorkspacePage();

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    _estimate = await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'fitToWindow');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Lock rectangular workspace then navigate to Drawings Page and verify lock reatined on return to canvas', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord300];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', '1/16" = 1\'');
      await _workspaceHelper.LockWorkspaceVerifyLockRetained(1000, 200);
      await browser.sleep(500);
    });

    it('should lock rectangular workspace then navigate to Drawings Page and verify lock retained on return to canvas', async () => {
      expect(_workspacePage.getTextLockWorkspaceButtonRightClickMenu()).toBe('Unlock');
    });
  });
 
});