import { browser } from 'protractor/built';
// import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
// import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { CanvasAnnotationToolbarPage } from '../../page-models/canvasAnnotationToolbar.page';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';

describe('Verify Canvas Annotation Toolbar buttons - en US', () => {
  const _canvasAnnotationToolbarPage = new CanvasAnnotationToolbarPage();
  
  const projectName = 'LCC Automation'
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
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

  it('should verify Auto Count Button is present on canvas annotation toolbar with tool tip', async () => {
    expect(await _canvasAnnotationToolbarPage.GetToolTipCanvasAnnotationToolbar('autoCount')).toBe('Auto Count');
  });

});
