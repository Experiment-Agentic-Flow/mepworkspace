import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CanvasPanZoomHelper } from '../../helpers/canvas/canvasPanZoom.helper';
import { CanvasToolbarHelper } from '../../helpers/canvas/canvasToolbar.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { LayersSidePanelHelper } from '../../helpers/layersSidePanel/layersSidePanel.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { UserSettingsHelper } from '../../helpers/graphicalTakeoffSettings/userSettings.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import { UserSettingsStyleHelper } from '../../helpers/graphicalTakeoffSettings/userSettingsStyle.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Dimension with Custom Style and verify style properties of annotation', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _canvasPanZoomHelper = new CanvasPanZoomHelper();
  const _canvasToolbarHelper = new CanvasToolbarHelper();
  const _layersSidePanelHelper = new LayersSidePanelHelper()
  const _stateHandler = new StateHandler();
  const _userSettingsStyleHelper = new UserSettingsStyleHelper();

  const projectName = 'LCC Automation';
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const StyleName = 'Custom Style';
  const LayerName = 'Dimension Layer';
  const PointStyle = 'Circle Outline';
  const LinePattern = 'Solid';
  const PointSize = '5';
  const StrokeWidth = '3';
  const PointText = 'LCC';
  const HighlighterWidth = '12';
  const Transparency = 50;

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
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
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw Dimension using Custom Style then verify style and annotation properties', () => {
    const styleId = _stateHandler.GetStyleValue('id', 1);
    const layerId = _stateHandler.GetLayerValue('id', 1);
    const layerName = _stateHandler.GetLayerValue('nodeName', 1)

    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord400];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _canvasPanZoomHelper.CollapseAuditTrailClickCanvasNavigationToolBarButton('actualSize');
      await _layersSidePanelHelper.CreateNewLayerWithExistingStyle(LayerName, StyleName);
      await _canvasToolbarHelper.SelectLayerByName(LayerName);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('dimension', 'click', xArray, yArray, false,);
      await _annotationHelper.moveMouseToXYCoordLeftClick(200, 200)
      await _annotationHelper.moveMouseToXYCoordLeftClick(100, 100);
      await browser.sleep(500);
    });

    it('should Create Custom Style and verify style properties', async () => {
        expect(await _stateHandler.GetStyleValue('fillColor', 1)).toBe('#009AD9');
        expect(await _stateHandler.GetStyleValue('highlighterColor', 1)).toBe('#FFD200');
        expect(await _stateHandler.GetStyleValue('highlighterWidth', 1)).toBe(12);
        expect(await _stateHandler.GetStyleValue('id', 1)).toBeDefined();
        expect(await _stateHandler.GetStyleValue('lineColor', 1)).toBe('#002D5B');
        expect(await _stateHandler.GetStyleValue('linePattern', 1)).toBe(1);
        expect(await _stateHandler.GetStyleValue('name', 1)).toBe('Custom Style');
        expect(await _stateHandler.GetStyleValue('pointColor', 1)).toBe('#002D5B'); 
        expect(await _stateHandler.GetStyleValue('pointSize', 1)).toBe(5); 
        expect(await _stateHandler.GetStyleValue('pointStyle', 1)).toBe('circleOutline'); 
        expect(await _stateHandler.GetStyleValue('pointText', 1)).toBe('LCC'); 
        expect(await _stateHandler.GetStyleValue('strokeWidth', 1)).toBe(3); 
        expect(await _stateHandler.GetStyleValue('transparency', 1)).toBe(10); 
    });

    it('should verify properties for annotation drawn with custom Layer and Style', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('styleId', 0, 0)).toBe(styleId);
        expect(await _stateHandler.GetAnnotationPropertyValue('layerId', 0, 0)).toBe(layerId);
        expect(await _stateHandler.GetAnnotationPropertyValue('styleId', 0, 1)).toBe(styleId);
        expect(await _stateHandler.GetAnnotationPropertyValue('layerId', 0, 1)).toBe(layerId);
        expect(await _stateHandler.GetAnnotationPropertyValue('styleId', 0, 2)).toBe(styleId);
        expect(await _stateHandler.GetAnnotationPropertyValue('layerId', 0, 2)).toBe(layerId);
    });

    it('should verify Annotation Properties side panel Layer and Style', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe(StyleName);
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe(layerName);
    });
  });
});
