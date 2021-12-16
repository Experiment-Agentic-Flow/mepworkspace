import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Multiple select and move Manual Count points then verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage()
  const _contextMenuHelper = new ContextMenuHelper
  const _stateHandler = new StateHandler();

  const projectName = 'LCC Automation';
  const drawingName = '4PagePDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Multiple Select 4 points in 6 point Manual Count Annotation Group via Box in then SPLIT then verify annotation properties', () => {
    const groupId1 = _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0);
    const groupId2 = _stateHandler.GetAnnotationPropertyValue('groupId', 1, 0);

    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord100,
        CoordinatesResources.XCoord200,
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord500,
        CoordinatesResources.XCoord600,
      ];
      const yArray = [
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await _annotationHelper.clickAndDragMouseFromOneLocationToAnother(90, 410, 90, 110);
      await browser.sleep(500);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', CoordinatesResources.XCoord100, CoordinatesResources.YCoord100, 'split');
      await browser.sleep(500);
    });

    it('should verify annotation 4 point manual count annotation group resulting from split', async () => {
        await _annotationHelper.mouseMoveToXYCoordClick(100, 100);

        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0)).toBe(groupId1);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 1)).toBe(groupId1);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 2)).toBe(groupId1);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 3)).toBe(groupId1);
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('4 of 4')
    });

    it('should verify annotation 2 point manual count annotation group resulting from split', async () => {
        await _annotationHelper.mouseMoveToXYCoordClick(600, 100);
        
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 0)).not.toBe(groupId1);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 1)).not.toBe(groupId1);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 0)).toBe(groupId2);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 1)).toBe(groupId2);
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('2 of 2')
    });
  });
});
