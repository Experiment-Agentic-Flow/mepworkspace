import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { Estimate } from '../../../hcui-e2e/common/data-setup/estimates/estimate';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Rectangular Workspace annotation and verify annotation properties', () => {
  let _estimate: Estimate;
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _workspaceHelper = new WorkspaceHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const distance = 15;

  beforeAll(async () => {
    _estimate = await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize');
    await browser.sleep(3000);
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Draw Rectangular Workspace annotation and verify DEFAULT annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord85, CoordinatesResources.XCoord500];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord500];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });

    it('should draw Rectangular Workspace annotation with DEFAULT annotation properties - verify details Type Annotation from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangular Workspace');
    });

    it('should draw Rectangular Workspace annotation with DEFAULT annotation properties - verify details User from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
    });

    it('should draw Rectangular Workspace annotation with DEFAULT annotation properties - verify details Name from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsName()).toBe('Workspace 1');
    });

    it('should draw Rectangular Workspace annotation with DEFAULT annotation properties - verify details Scale from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsScale()).toBe('1/8" = 1\'');
    });
  });

  describe('Draw Rectangular Workspace annotation and verify CUSTOM annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord200];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', '1/16" = 1\'');
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties - verify details Type Annotation from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangular Workspace');
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties - verify details User from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties - verify details Name from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsName()).toBe('customRectWS');
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties - verify details Scale from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsScale()).toBe('1/16" = 1\'');
    });
  });

  describe('Draw Rectangular Workspace annotation and verify CUSTOM, CALIBRATED scale annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord400];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArray, yArray);
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties - verify details Type Annotation from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangular Workspace');
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties - verify details User from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties - verify details Name from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsName()).toBe('customRectWS');
    });

    it('should draw Rectangular Workspace annotation with CUSTOM annotation properties - verify details Scale from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsScale()).toBe('0.56" = 1\'');
    });
  });

  describe('Draw a second Rectangular Workspace annotation and verify DEFAULT annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord550, CoordinatesResources.XCoord700];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord200];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });

    it('should draw a second Rectangular Workspace annotation with DEFAULT annotation properties - verify details Type Annotation from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangular Workspace');
    });

    it('should draw a second Rectangular Workspace annotation with DEFAULT annotation properties - verify details User from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
    });

    it('should draw a second Rectangular Workspace annotation with DEFAULT annotation properties - verify details Name from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsName()).toBe('Workspace 2');
    });

    it('should draw a second Rectangular Workspace annotation with DEFAULT annotation properties - verify details Scale from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsScale()).toBe('1/8" = 1\'');
    });
  }); 

});
