import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { ToastMessagePage } from '../../page-models/toastMessage.page';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Delete Polygon Workspace annotation and verify green toaster', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _toastMessagePage = new ToastMessagePage();
  const _contextMenuHelper = new ContextMenuHelper();
  const _workspaceHelper = new WorkspaceHelper();
  const distance = 15;

  beforeAll(async () => {
    const projectName = 'LCC Automation';
    const drawingName = 'AutoCountDrawingPDF.pdf';
    const scale = '1/8" = 1\'';

    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
    await browser.sleep(1500);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw Polygon Workspace annotation with DEFAULT settings and Delete with Shift Delete keys - verify green toaster', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1000];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85, CoordinatesResources.YCoord150, CoordinatesResources.YCoord150];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
      await _annotationHelper.deleteAnnotationWithShiftDelete(xArray[0], yArray[0]);
    });
    
    it('should draw Polygon Workspace annotation with DEFAULT settings and Delete by shift delete keys - verify green toaster', () => {
    expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });

  describe('Draw Polygon Workspace annotation with DEFAULT settings and Delete with Delete key - verify green toaster', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1000];
      const yArray = [CoordinatesResources.YCoord200, CoordinatesResources.YCoord200, CoordinatesResources.YCoord300, CoordinatesResources.YCoord300];
  
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
      await _annotationHelper.deleteAnnotationWithDeleteKey(xArray[0], yArray[0]);
    });
    
    it('should draw Polygon Workspace annotation with DEFAULT settings and Delete by delete key - verify green toaster', async() => {
    expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });

  describe('Draw Polygon Workspace annotation with DEFAULT settings and Delete with Right Click - verify green toaster', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1000];
      const yArray = [CoordinatesResources.YCoord350, CoordinatesResources.YCoord350, CoordinatesResources.YCoord400, CoordinatesResources.YCoord400];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', xArray[0], yArray[0], 'delete');
    });

    it('should draw Polygon Workspace annotation with DEFAULT settings and Delete by right click - verify green toaster', async() => {
    expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });

  describe('Draw Polygon Workspace annotation with CUSTOM settings, CALIBRATED scale and Delete with Shift Delete keys - verify green toaster', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord350, CoordinatesResources.XCoord400, CoordinatesResources.XCoord400, CoordinatesResources.XCoord350];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85, CoordinatesResources.YCoord150, CoordinatesResources.YCoord150];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArray, yArray);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
      await _annotationHelper.deleteAnnotationWithShiftDelete(xArray[0], yArray[0]);
    });
    
    it('draw Polygon Workspace annotation with CUSTOM settings, CALIBRATED scale and Delete by shift delete keys - verify green toaster', () => {
    expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });

  describe('Draw Polygon Workspace annotation with CUSTOM settings, CALIBRATED scale and Delete with Delete key - verify green toaster', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord350, CoordinatesResources.XCoord400, CoordinatesResources.XCoord400, CoordinatesResources.XCoord350];
      const yArray = [CoordinatesResources.YCoord200, CoordinatesResources.YCoord200, CoordinatesResources.YCoord300, CoordinatesResources.YCoord300];
  
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArray, yArray);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
      await _annotationHelper.deleteAnnotationWithDeleteKey(xArray[0], yArray[0]);
    });
    
    it('should draw Polygon Workspace annotation with CUSTOM settings, CALIBRATED scale and Delete by delete key - verify green toaster', async() => {
    expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });

  describe('Draw Polygon Workspace annotation with CUSTOM settings, CALIBRATED scale and Delete with Right Click - verify green toaster', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord350, CoordinatesResources.XCoord400, CoordinatesResources.XCoord400, CoordinatesResources.XCoord350];
      const yArray = [CoordinatesResources.YCoord350, CoordinatesResources.YCoord350, CoordinatesResources.YCoord400, CoordinatesResources.YCoord400];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArray, yArray);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', xArray[0], yArray[0], 'delete');

    });

    it('should draw Polygon Workspace annotation with CUSTOM settings, CALIBRATED scale and Delete by right click - verify green toaster', async() => {
    expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });
});