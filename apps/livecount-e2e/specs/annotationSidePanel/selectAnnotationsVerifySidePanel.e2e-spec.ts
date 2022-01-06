import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import { NoteHelper } from '../../helpers/note/note.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw annotations and verify side panel and annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _workspaceHelper = new WorkspaceHelper();
  const _noteHelper = new NoteHelper();

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const distance = 15;

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'fitToWindow');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Draw Rectangular Workspace annotation with DEFAULT annotation properties - verify side panel and annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await browser.sleep(1500);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });
    
    it('should draw Rectangular Workspace annotation with DEFAULT annotation properties - verify side panel and annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangular Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    });
  });

  describe('Draw Rectangular Workspace annotation with CUSTOM annotation properties - verify side panel and annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord200];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', '1/16" = 1\'');
      await browser.sleep(1500);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });
    
    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties - verify side panel and annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangular Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    });
  });
  
  describe('Draw Rectangular Workspace annotation with CUSTOM annotation properties and CALIBRATED scale - verify side panel and annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord250, CoordinatesResources.YCoord300];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArray, yArray);
      await browser.sleep(2000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });
    
    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties and CALIBRATED scale - verify side panel and annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangular Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    });
  });

  describe('Draw Polygon Workspace annotation with DEFAULT annotation properties - verify side panel and annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1000];
      const yArray = [CoordinatesResources.YCoord350, CoordinatesResources.YCoord350, CoordinatesResources.YCoord400, CoordinatesResources.YCoord400];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await browser.sleep(1500);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });
    
    it('should draw Polygon Workspace annotation with DEFAULT annotation properties - verify side panel and annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    });
  });

  describe('Draw Polygon Workspace annotation with CUSTOM annotation properties - verify side panel and annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1000];
      const yArray = [CoordinatesResources.YCoord500, CoordinatesResources.YCoord500, CoordinatesResources.YCoord600, CoordinatesResources.YCoord600];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', '1/16" = 1\'');
      await browser.sleep(1500);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });
    
    it('should draw Polygon Workspace annotation with CUSTOM annotation properties - vverify side panel and annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    });
  });
  
  describe('Draw Polygon Workspace annotation with CUSTOM annotation properties and CALIBRATED scale - verify side panel and annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord300, CoordinatesResources.XCoord500, CoordinatesResources.XCoord500, CoordinatesResources.XCoord300];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85, CoordinatesResources.YCoord150, CoordinatesResources.YCoord150];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArray, yArray);
      await browser.sleep(2000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });
    
    it('should draw Polygon Workspace annotation with CUSTOM annotation properties and CALIBRATED scale - verify side panel and annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    });
  });

  describe('Draw Manual Count annotation with Default Style and Layer - verify side panel and annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord600, CoordinatesResources.XCoord700];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord150];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });
    
    it('should draw Manual Count annotation with Default Style and Layer - verify side panel and annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Count');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    });
  });

  describe('Draw Length annotation with Default Style and Layer - verify side panel and annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord300, CoordinatesResources.XCoord500];
      const yArray = [CoordinatesResources.YCoord200, CoordinatesResources.YCoord200];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });
    
    it('should draw Length annotation with Default Style and Layer - verify side panel and annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    });
  });

  describe('Draw Polygon annotation with Default Style and Layer - verify side panel and annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord300, CoordinatesResources.XCoord500, CoordinatesResources.XCoord500, CoordinatesResources.XCoord300];
      const yArray = [CoordinatesResources.YCoord250, CoordinatesResources.YCoord250, CoordinatesResources.YCoord300, CoordinatesResources.YCoord300];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygon', 'click', xArray, yArray, true);
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });
    
    it('should draw Polygon annotation with Default Style and Layer - verify side panel and annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    });
  });

  describe('Draw Rectangle annotation with Default Style and Layer - verify side panel and annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord600, CoordinatesResources.XCoord700];
      const yArray = [CoordinatesResources.YCoord250, CoordinatesResources.YCoord300];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangle', 'clickAndDrag', xArray, yArray, false);
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });
    
    it('should draw Rectangle annotation with Default Style and Layer - verify side panel and annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangle');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');  
    });
  });

  describe('Draw Circle annotation with Default Style and Layer - verify side panel and annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord950];
      const yArray = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord300];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('circle', 'clickAndDrag', xArray, yArray, false);
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });
    
    it('should draw Circle annotation with Default Style and Layer - verify side panel and annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Circle');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    });
  });

  describe('Draw Note annotation with Default Style and Layer - verify side panel and annotation properties', () => {
    beforeAll(async () => {
      const xArray = CoordinatesResources.XCoord300;
      const yArray = CoordinatesResources.YCoord400;

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('note', 'click', xArray, yArray, false);
      await _noteHelper.SelectNoteUpdateNoteText(xArray, yArray, 'Custom Text')
      await browser.sleep(1500);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray, yArray);
    });
    
    it('should draw Note annotation with Default Style and Layer - verify side panel and annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Note');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    });
  });

  describe('Draw Line Highlighter annotation with Default Style and Layer - verify side panel and annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord500, CoordinatesResources.XCoord700];
      const yArray = [CoordinatesResources.YCoord400, CoordinatesResources.YCoord600];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('lineHighlighter', 'click', xArray, yArray, true);
      await browser.sleep(1500);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[1], yArray[1]);
    });
    
    it('should draw Line Highlighter annotation with Default Style and Layer - verify side panel and annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Line Highlighter');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    });
  });

  describe('Draw Freehand Highlighter annotation with Default Style and Layer - verify side panel and annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord800, CoordinatesResources.XCoord850];
      const yArray = [CoordinatesResources.YCoord400, CoordinatesResources.YCoord600];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('freehandHighlighter', 'clickAndDrag', xArray, yArray, true);
      await browser.sleep(1500);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[1], yArray[1]);
    });
    
    it('should draw Freehand Highlighter annotation with Default Style and Layer - verify side panel and annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Freehand Highlighter');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    });
  });

  describe('Draw Dimension annotation with Default Style and Layer - verify side panel and annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord300, CoordinatesResources.XCoord500];
      const yArray = [CoordinatesResources.YCoord500, CoordinatesResources.YCoord500];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('dimension', 'click', xArray, yArray, false);
      await browser.sleep(1500);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[1], yArray[1]);
    });
    
    it('should draw Dimension annotation with Default Style and Layer - verify side panel and annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Dimension');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    });
  });
  
});