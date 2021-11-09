import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CanvasPanZoomHelper } from '../../helpers/canvas/canvasPanZoom.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { UserSettingsHelper } from '../../helpers/graphicalTakeoffSettings/userSettings.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import { UserSettingsStyleHelper } from '../../helpers/graphicalTakeoffSettings/userSettingsStyle.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Line Highlighter with Custom Style and verify style properties of annotation', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _canvasPanZoomHelper = new CanvasPanZoomHelper();
  const _stateHandler = new StateHandler();
  const _userSettingsStyleHelper = new UserSettingsStyleHelper();

  const projectName = 'LCC Automation';
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const StyleName = 'Custom Style';
  const PointStyle = 'Triangle Outline';
  const LinePattern = 'Dashed';
  const PointSize = '20';
  const StrokeWidth = '10';
  const PointText = 'LCC';
  const HighlighterWidth = '45';
  const Transparency = 353;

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
    await browser.sleep(3000);
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw Line Highlighter using Custom Style then verify style and annotation properties', () => {
    const styleId = _stateHandler.GetStyleValue('id', 1);

    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord300];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _canvasPanZoomHelper.CollapseAuditTrailClickCanvasNavigationToolBarButton('actualSize');
      await _annotationDrawHelper.DrawAnyBasicAnnotation('lineHighlighter', 'click', xArray, yArray, true, StyleName);
      await browser.sleep(500);
    });

    it('should Create Custom Style and verify style properties', async () => {
        expect(await _stateHandler.GetStyleValue('fillColor', 1)).toBe('#009AD9');
        expect(await _stateHandler.GetStyleValue('highlighterColor', 1)).toBe('#FFD200');
        expect(await _stateHandler.GetStyleValue('highlighterWidth', 1)).toBe(45);
        expect(await _stateHandler.GetStyleValue('id', 1)).toBeDefined();
        expect(await _stateHandler.GetStyleValue('lineColor', 1)).toBe('#002D5B');
        expect(await _stateHandler.GetStyleValue('linePattern', 1)).toBe(1);
        expect(await _stateHandler.GetStyleValue('name', 1)).toBe('Custom Style');
        expect(await _stateHandler.GetStyleValue('pointColor', 1)).toBe('#002D5B'); 
        expect(await _stateHandler.GetStyleValue('pointSize', 1)).toBe(20); 
        expect(await _stateHandler.GetStyleValue('pointStyle', 1)).toBe(7); 
        expect(await _stateHandler.GetStyleValue('pointText', 1)).toBe('LCC'); 
        expect(await _stateHandler.GetStyleValue('strokeWidth', 1)).toBe(10); 
        expect(await _stateHandler.GetStyleValue('transparency', 1)).toBe(80); 
    });

    it('should verify STYLE ID property for annotation drawn with custom Style', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('styleId', 0, 0)).toBe(styleId);
        expect(await _stateHandler.GetAnnotationPropertyValue('styleId', 0, 1)).toBe(styleId);
        expect(await _stateHandler.GetAnnotationPropertyValue('styleId', 0, 2)).toBe(styleId);
    });
  });
});
