import { browser } from 'protractor/built';
import { Estimate } from '../../../hcui-e2e/common/data-setup/estimates/estimate';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { HeaderPage } from '../../../hcui-e2e/page-models/common/header.page';
import { CanvasAnnotationToolbarPage } from '../../page-models/canvasAnnotationToolbar.page';
import { DrawingsHelper } from '../../../hcui-e2e/common/helpers/estimates/estimate-setup/drawings.helper';
import { LeftHandMenuPage } from '../../../hcui-e2e/page-models/common/left-hand-menu.page';

describe('Verify Canvas Annotation Toolbar buttons - en US', () => {
  const _estimate = new Estimate();
  const _canvasAnnotationToolbarPage = new CanvasAnnotationToolbarPage();
  const _estimateHelper = new EstimatesHelper();
  const drawingName = 'AutoCountDrawingPDF.pdf';

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await new NavigationHelper().LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    }
    await _estimateHelper.DeleteAllEstimates();
    await _estimateHelper.CreateFirstEstimate(_estimate);
    await new DrawingsHelper().UploadAnyDrawingFile(drawingName);
    await new LeftHandMenuPage().ClickTakeoffLink();
  });

  afterAll(async () => {
    await _estimateHelper.DeleteAllEstimates();
  });

  it('should verify Rectangle Annotation Button is present on canvas annotation toolbar with tool tip', async () => {
    expect(await _canvasAnnotationToolbarPage.GetToolTipCanvasAnnotationToolbar('rectangle')).toBe('Rectangle');
  });

  it('should verify Circle Annotation Button is present on canvas annotation toolbar with tool tip', async () => {
    expect(await _canvasAnnotationToolbarPage.GetToolTipCanvasAnnotationToolbar('circle')).toBe('Circle');
  });

  it('should verify Note Annotation Button is present on canvas annotation toolbar with tool tip', async () => {
    expect(await _canvasAnnotationToolbarPage.GetToolTipCanvasAnnotationToolbar('note')).toBe('Note');
  });

  it('should verify Polygon Annotation Button is present on canvas annotation toolbar with tool tip', async () => {
    expect(await _canvasAnnotationToolbarPage.GetToolTipCanvasAnnotationToolbar('polygon')).toBe('Polygon');
  });

  it('should verify Dimension Annotation Button is present on canvas annotation toolbar with tool tip', async () => {
    expect(await _canvasAnnotationToolbarPage.GetToolTipCanvasAnnotationToolbar('dimension')).toBe('Dimension');
  });

  it('should verify Line Highlighter Annotation Button is present on canvas annotation toolbar with tool tip', async () => {
    expect(await _canvasAnnotationToolbarPage.GetToolTipCanvasAnnotationToolbar('lineHighlighter')).toBe('Highlighter');
  });

  it('should verify Rectangular Workspace Annotation Button is present on canvas annotation toolbar with tool tip', async () => {
    expect(await _canvasAnnotationToolbarPage.GetToolTipCanvasAnnotationToolbar('rectangularWorkspace')).toBe('Rectangular Workspace');
  });

  it('should verify Polygon Workspace Annotation Button is present on canvas annotation toolbar with tool tip', async () => {
    expect(await _canvasAnnotationToolbarPage.GetToolTipCanvasAnnotationToolbar('polygonWorkspace')).toBe('Polygon Workspace');
  });

  it('should verify Manual Count Annotation Button is present on canvas annotation toolbar with tool tip', async () => {
    expect(await _canvasAnnotationToolbarPage.GetToolTipCanvasAnnotationToolbar('manualCount')).toBe('Count');
  });

  it('should verify Length Annotation Button is present on canvas annotation toolbar with tool tip', async () => {
    expect(await _canvasAnnotationToolbarPage.GetToolTipCanvasAnnotationToolbar('length')).toBe('Length');
  });

  it('should verify Freehand Highlighter Annotation Button is present on canvas annotation toolbar with tool tip', async () => {
    expect(await _canvasAnnotationToolbarPage.GetToolTipCanvasAnnotationToolbar('freehandHighlighter')).toBe('Freehand Highlighter');
  });

});
