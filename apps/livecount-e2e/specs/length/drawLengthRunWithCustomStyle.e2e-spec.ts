import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CanvasPanZoomHelper } from '../../helpers/canvas/canvasPanZoom.helper';
import { CanvasToolbarHelper } from '../../helpers/canvas/canvasToolbar.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { LayersSidePanelHelper } from '../../helpers/layersSidePanel/layersSidePanel.helper';
import { UserSettingsHelper } from '../../helpers/graphicalTakeoffSettings/userSettings.helper';
import { UserSettingsStyleHelper } from '../../helpers/graphicalTakeoffSettings/userSettingsStyle.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Length Run with Custom Style and verify style properties of annotation', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _canvasPanZoomHelper = new CanvasPanZoomHelper();
  const _canvasToolbarHelper = new CanvasToolbarHelper();
  const _layersSidePanelHelper = new LayersSidePanelHelper();
  const _userSettingsStyleHelper = new UserSettingsStyleHelper();

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const StyleName = 'Custom Style';
  const LayerName = 'Length Layer';
  const PointStyle = 'Diagonal Cross';
  const LinePattern = 'Dashed';
  const PointSize = '15';
  const StrokeWidth = '20';
  const PointText = 'LCC';
  const HighlighterWidth = '30';
  const Transparency = 224;

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'fitToWindow');
    await _userSettingsStyleHelper.NavigateToUserSettingsCreateStyleReturnToCanvas(
      StyleName,
      PointStyle,
      LinePattern,
      PointSize,
      StrokeWidth,
      PointText,
      HighlighterWidth,
      Transparency
    );
  });

  afterAll(async () => {
    await new UserSettingsHelper().NavigateToUserSettingsClickTab('Styles')
    await _userSettingsStyleHelper.ClickStyleRowDeleteStyleRow(0)
    await browser.sleep(3000);
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Draw length run using Custom Style then verify style and annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _canvasPanZoomHelper.CollapseAuditTrailClickCanvasNavigationToolBarButton('actualSize');
      await _layersSidePanelHelper.CreateNewLayerWithExistingStyle(LayerName, StyleName);
      await _canvasToolbarHelper.SelectLayerByName(LayerName);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await _annotationHelper.moveMouseToXYCoordLeftClick(300, 100)
      await _annotationHelper.moveMouseToXYCoordLeftClick(100, 100);
      await browser.sleep(500);
    });

    it('should Create Custom Style and verify style properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe(StyleName);
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe(LayerName);
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsWorkspaceScale()).toBe('1/8" = 1\''); 
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('150 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('2 of 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('1 of 1');
    });
  });

});
