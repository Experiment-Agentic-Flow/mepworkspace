import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CanvasPanZoomHelper } from '../../helpers/canvas/canvasPanZoom.helper';
import { CanvasToolbarHelper } from '../../helpers/canvas/canvasToolbar.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { LayersSidePanelHelper } from '../../helpers/layersSidePanel/layersSidePanel.helper';
import { UserSettingsHelper } from '../../helpers/graphicalTakeoffSettings/userSettings.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import { UserSettingsStyleHelper } from '../../helpers/graphicalTakeoffSettings/userSettingsStyle.helper';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Polygon Workspace with Custom Style and verify style properties of annotation', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _canvasPanZoomHelper = new CanvasPanZoomHelper();
  const _canvasToolbarHelper = new CanvasToolbarHelper();
  const _layersSidePanelHelper = new LayersSidePanelHelper();
  const _stateHandler = new StateHandler();
  const _userSettingsStyleHelper = new UserSettingsStyleHelper();
  const _workspaceHelper = new WorkspaceHelper();
  
  const projectName = 'LCC Automation';
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const StyleName = 'Custom Style';
  const LayerName = 'Polygon Workspace Layer';
  const PointStyle = 'Cross';
  const LinePattern = 'Dotted';
  const PointSize = '4';
  const StrokeWidth = '2';
  const PointText = 'LCC';
  const HighlighterWidth = '8';
  const Transparency = 95;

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

  describe('Draw Polygon Workspaceusing Custom Style then verify style and annotation properties', () => {
    const styleId = _stateHandler.GetStyleValue('id', 1);
    const layerId = _stateHandler.GetLayerValue('id', 1);
    const layerName = _stateHandler.GetLayerValue('nodeName', 1)

    beforeAll(async () => {
        const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200, CoordinatesResources.XCoord250, CoordinatesResources.XCoord200, CoordinatesResources.XCoord100];
        const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100, CoordinatesResources.YCoord150, CoordinatesResources.YCoord200, CoordinatesResources.YCoord200];
  
      await _canvasPanZoomHelper.CollapseAuditTrailClickCanvasNavigationToolBarButton('actualSize');
      await _layersSidePanelHelper.CreateNewLayerWithExistingStyle(LayerName, StyleName);
      await _canvasToolbarHelper.SelectLayerByName(LayerName);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await _annotationHelper.moveMouseToXYCoordLeftClick(400, 400)
      await _annotationHelper.moveMouseToXYCoordLeftClick(150, 150);
      await browser.sleep(500);
    });

    it('should Create Custom Style and verify style properties', async () => {
        expect(await _stateHandler.GetStyleValue('fillColor', 1)).toBe('#009AD9');
        expect(await _stateHandler.GetStyleValue('highlighterColor', 1)).toBe('#FFD200');
        expect(await _stateHandler.GetStyleValue('highlighterWidth', 1)).toBe(8);
        expect(await _stateHandler.GetStyleValue('id', 1)).toBeDefined();
        expect(await _stateHandler.GetStyleValue('lineColor', 1)).toBe('#002D5B');
        expect(await _stateHandler.GetStyleValue('linePattern', 1)).toBe(2);
        expect(await _stateHandler.GetStyleValue('name', 1)).toBe('Custom Style');
        expect(await _stateHandler.GetStyleValue('pointColor', 1)).toBe('#002D5B'); 
        expect(await _stateHandler.GetStyleValue('pointSize', 1)).toBe(4); 
        expect(await _stateHandler.GetStyleValue('pointStyle', 1)).toBe('cross'); 
        expect(await _stateHandler.GetStyleValue('pointText', 1)).toBe('LCC'); 
        expect(await _stateHandler.GetStyleValue('strokeWidth', 1)).toBe(2); 
        expect(await _stateHandler.GetStyleValue('transparency', 1)).toBe(20); 
    });

    it('should verify STYLE ID property for annotation drawn with custom Style', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('styleId', 0, 0)).toBe(styleId);
        expect(await _stateHandler.GetAnnotationPropertyValue('layerId', 0, 0)).toBe(layerId);
    });

    it('should verify Annotation Properties side panel Layer and Style', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe(StyleName);
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe(layerName);
    });
  });
});
