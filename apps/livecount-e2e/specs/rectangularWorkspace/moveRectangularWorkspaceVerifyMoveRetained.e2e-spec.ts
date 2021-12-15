import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';

import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Move rectangular workspace then navigate to Drawings Page, verify move and annotation properties retained without changes on return to canvas', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _workspaceHelper = new WorkspaceHelper();

  const distance = 15;
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'fitToWindow');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Move rectangular workspace then navigate to Drawings Page, verify move and DEFAULT annotation side panel properties retained without changes on return to canvas', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord150];
      const xArrayMove = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord500];
      const yArrayMove = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'Workspace 1', '1/8" = 1\'');
      await _annotationDrawHelper.MoveAnnotationVerifyMoveRetained(
        xArrayMove[0],
        xArrayMove[1],
        yArrayMove[0],
        yArrayMove[1]
      );
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(490, 90);
    });

    it('should verify annotation side panel properties for moved Rectangular Workspace annotation with DEFAULT name and scale', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangular Workspace');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsWorkspaceName()).toBe('Workspace 1');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsWorkspaceScale()).toBe('1/8" = 1\'');
    });
  });

  describe('Move rectangular workspace then navigate to Drawings Page, verify move and CUSTOM annotation properties retained without changes on return to canvas', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord200, CoordinatesResources.YCoord300];
      const xArrayMove = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord500];
      const yArrayMove = [CoordinatesResources.YCoord250, CoordinatesResources.YCoord250];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', '1/16" = 1\'');
      await _annotationDrawHelper.MoveAnnotationVerifyMoveRetained(
        xArrayMove[0],
        xArrayMove[1],
        yArrayMove[0],
        yArrayMove[1]
      );
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(490, 240);
    });

    it('should verify annotation side panel propertes for moved Rectangular Workspace annotation with CUSTOM name and scale', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangular Workspace');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsWorkspaceName()).toBe('customRectWS');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsWorkspaceScale()).toBe('1/16" = 1\'');
    });
  });

  describe('Move rectangular workspace then navigate to Drawings Page, verify move, CUSTOM annotation properties and CALIBRATED scale retained without changes on return to canvas', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord400];
      const xArrayMove = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord500];
      const yArrayMove = [CoordinatesResources.YCoord350, CoordinatesResources.YCoord350];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArray, yArray);
      await _annotationDrawHelper.MoveAnnotationVerifyMoveRetained(
        xArrayMove[0],
        xArrayMove[1],
        yArrayMove[0],
        yArrayMove[1]
      );
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(490, 340);
    });

    it('should verify annotation side panel properties for moved Rectangular Workspace annotation with CUSTOM name and CALIBRATE scale', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangular Workspace');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsWorkspaceName()).toBe('customRectWS');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsWorkspaceScale()).toBe('0.79" = 1\'');
    });
  });
});
