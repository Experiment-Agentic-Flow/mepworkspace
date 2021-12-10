import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { DrawingScaleHelper } from '../../helpers/drawingScale/drawingScale.helper';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Update Drawing Scale when Workspace Contains Annotations and verify properties of those annotations', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _drawingScaleHelper = new DrawingScaleHelper();
  const _workspaceHelper = new WorkspaceHelper();

  beforeAll(async () => {
    const drawingName = 'AutoCountDrawingPDF.pdf';
    const scale = '1/4" = 1\'';

    const xArray = [CoordinatesResources.XCoord85, CoordinatesResources.XCoord1000];
    const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord1000];

    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'fitToWindow');
    await browser.sleep(1000)
    await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
    await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'Workspace1', scale);
    await browser.sleep(500);
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Draw Rectangle annotation in Workspace and verify annotation properties side panel following drawing scale change', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord200];
      const scale = '1/8" = 1\'';

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangle', 'clickAndDrag', xArray, yArray, false);
      await _drawingScaleHelper.ChangeActiveDrawingScale(scale);
      await _annotationHelper.moveMouseToXYCoordLeftClick(110, 110);
    });

    it('should verify Annotation Properties shown in Side Panel for Rectangle contained in Rectangular Workspace is not modified following drawing scale change', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangle');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('228.41 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('60.45 ft');
    });
  });

  describe('Draw Circle annotation in Workspace and verify annotation properties following drawing scale change', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord250, CoordinatesResources.XCoord300];
      const yArray = [CoordinatesResources.YCoord250, CoordinatesResources.YCoord300];
      const scale = '1/16" = 1\'';

      await _annotationDrawHelper.DrawAnyBasicAnnotation('circle', 'clickAndDrag', xArray, yArray, false);
      await _drawingScaleHelper.ChangeActiveDrawingScale(scale);
      await _annotationHelper.moveMouseToXYCoordLeftClick(275, 275);
    });

    it('should verify Annotation Properties shown in Side Panel for Circle contained in Rectangular Workspace is not modified following drawing scale change', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Circle');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('179.40 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('47.48 ft');
    });
  });

  describe('Draw Dimension annotation in Workspace and verify annotation properties side panel following drawing scale change', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord500, CoordinatesResources.XCoord700];
      const yArray = [CoordinatesResources.YCoord500, CoordinatesResources.YCoord500];
      const scale = '1/32" = 1\'';

      await _annotationDrawHelper.DrawAnyBasicAnnotation('dimension', 'click', xArray, yArray, false);
      await _drawingScaleHelper.ChangeActiveDrawingScale(scale);
      await _annotationHelper.moveMouseToXYCoordLeftClick(500, 500);
    });

    it('should verify Annotation Properties shown in Side Panel for Dimension contained in Rectangular Workspace is not modified following drawing scale change', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Dimension');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('30.23 ft');
    });
  });
});
