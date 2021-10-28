import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw annotations and verify side panel and annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _workspaceHelper = new WorkspaceHelper();

  const projectName = 'LCC Automation';
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const distance = 15;

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw Rectangular Workspace annotation with DEFAULT annotation properties - verify side panel and annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
      await browser.sleep(1500);
    });
    
    it('should draw Rectangular Workspace annotation with DEFAULT annotation properties - verify side panel header', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
    });

    it('should draw Rectangular Workspace annotation with DEFAULT annotation properties - verify style header', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
    });

    it('should draw Rectangular Workspace annotation with DEFAULT annotation properties - verify layer header', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
    });

    it('should draw Rectangular Workspace annotation with DEFAULT annotation properties - verify annotation properties header', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
    });

    it('should draw Rectangular Workspace annotation with DEFAULT annotation properties - verify details annotation from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotation()).toBe('Rectangular Workspace');
    });

    it('should draw Rectangular Workspace annotation with DEFAULT annotation properties - verify details user from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUser()).toBe('LCC Protractor');
    });
  });

  describe('Draw Rectangular Workspace annotation with CUSTOM annotation properties - verify side panel and annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord200];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', '1/16" = 1\'');
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
      await browser.sleep(1500);
    });
    
    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties - verify side panel header', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties - verify style header', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties - verify layer header', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties - verify annotation properties header', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties - verify details annotation from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotation()).toBe('Rectangular Workspace');
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties - verify details user from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUser()).toBe('LCC Protractor');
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
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
      await browser.sleep(1500);
    });
    
    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties and CALIBRATED scale - verify side panel header', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties and CALIBRATED scale - verify style header', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationStyleHeader()).toBe('Style');
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties and CALIBRATED scale - verify layer header', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationLayerHeader()).toBe('Layer');
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties and CALIBRATED scale - verify annotation properties header', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesHeader()).toBe('Annotation Properties');
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties and CALIBRATED scale - verify details annotation from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotation()).toBe('Rectangular Workspace');
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties and CALIBRATED scale - verify details user from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUser()).toBe('LCC Protractor');
    });
  });
});