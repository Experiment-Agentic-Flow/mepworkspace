import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CanvasAnnotationToolbarPage } from '../../page-models/canvasAnnotationToolbar.page';
import { DrawingsHelper } from '../../../hcui-e2e/common/helpers/estimates/estimate-setup/drawings.helper';
import { Estimate } from '../../../hcui-e2e/common/data-setup/estimates/estimate';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { HeaderPage } from '../../../hcui-e2e/page-models/common/header.page';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';
import { NewGraphicalTakeoffPage } from '../../../hcui-e2e/page-models/estimates/takeoff/new-graphical-takeoff.page';
import { SystemsPage } from '../../../hcui-e2e/page-models/estimates/estimate-setup/systems/systems.page';
import * as CoordinatesResources from '../../resources/annotationDraw/drawCoordinates.resources.json';

describe('Verify Canvas Annotation Toolbar buttons - en US', () => {
  const _estimate = new Estimate();
  const _canvasAnnotationToolbarPage = new CanvasAnnotationToolbarPage();
  const _estimateHelper = new EstimatesHelper();
  const _newGraphicalTakeoffPage = new NewGraphicalTakeoffPage();

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const xArray = [
    CoordinatesResources.XCoord150,
    CoordinatesResources.XCoord500,
  ];

  const yArray = [
    CoordinatesResources.YCoord150,
    CoordinatesResources.YCoord500,
  ];

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await new NavigationHelper().LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    }
    await _estimateHelper.DeleteAllEstimates();
    await _estimateHelper.CreateFirstEstimate(_estimate);
    await new DrawingsHelper().UploadAnyDrawingFile(drawingName);
    await new SystemsPage().ClickNextBeginTakeoffButton();
    await _newGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(scale);
    await _newGraphicalTakeoffPage.ClickAuditTrailButton();
    await browser.sleep(5000);
    await new AnnotationDrawHelper().DrawAnyBasicAnnotation('dimension', 'clickAndMoveTo');
    await browser.sleep(50000)
  });

  afterAll(async () => {
    //await _estimateHelper.DeleteAllEstimates();

  });

  it('should verify Rectangle Annotation Button is present on canvas annotation toolbar with tool tip', async () => {
    //expect(await _canvasAnnotationToolbarPage.GetToolTipCanvasAnnotationToolbar('rectangle')).toBe('Rectangle');
  });



});
