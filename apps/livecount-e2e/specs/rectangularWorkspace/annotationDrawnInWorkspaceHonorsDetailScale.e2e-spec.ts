import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw annotation in workspace with custom detail scale with and verify properties of those annotations', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _workspaceHelper = new WorkspaceHelper();

  beforeAll(async () => {
    const drawingName = 'AutoCountDrawingPDF.pdf';
    const scale = '1/4" = 1\'';

    const xArray = [CoordinatesResources.XCoord300, CoordinatesResources.XCoord700];
    const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord500];

    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'fitToWindow');
    await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
    await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'Rect WS', '1/8" = 1\'');
    await browser.sleep(1500);
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Draw Rectangular annotation in Rectangular Workspace and verify annotation properties honor detail scale', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord350, CoordinatesResources.XCoord450];
      const yArray = [CoordinatesResources.YCoord125, CoordinatesResources.YCoord200];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangle', 'clickAndDrag', xArray, yArray, false);
      await _annotationHelper.moveMouseToXYCoordLeftClick(375, 150);
    });

    it('should verify Annotation Side Panel properties for Rectangle annotation drawn INSIDE Rectangular Workspace which honors custom workspace scale', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangle');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('685.24 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('105.79 ft');
    });
  });

  describe('Draw Circle annotation in Rectangular Workspace and verify annotation properties honor detail scale', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord500, CoordinatesResources.XCoord550];
      const yArray = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord300];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('circle', 'clickAndDrag', xArray, yArray, false);
      await _annotationHelper.moveMouseToXYCoordLeftClick(500, 300);
    });

    it('should verify Annotation Side Panel properties for Circle annotation drawn INSIDE Rectangular Workspace which honors custom workspace scale', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Circle');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('717.58 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('94.96 ft');
    });

  });

  describe('Draw Dimension annotation in Rectangular Workspace and verify annotation properties honor detail scale', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord350, CoordinatesResources.XCoord350];
      const yArray = [CoordinatesResources.YCoord250, CoordinatesResources.YCoord500];

      //draws Annotation inside workspace
      await _annotationDrawHelper.DrawAnyBasicAnnotation('dimension', 'click', xArray, yArray, false);
      await _annotationHelper.moveMouseToXYCoordLeftClick(350, 250);
    });

    it('should verify Annotation Side Panel properties for Dimension annotation drawn INSIDE Rectangular Workspace honors customworkspace scale', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Dimension');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('75.57 ft');
    });
  });
});
