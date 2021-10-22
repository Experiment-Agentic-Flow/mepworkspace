import { browser } from 'protractor/built';
import { CanvasToolbarHelper } from '../../../helpers/canvas/canvasToolBar.helper';
import { EstimatesHelper } from '../../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { NavigationHelper } from '../../../../hcui-e2e/common/helpers/common/navigation.helper';
import { HeaderPage } from '../../../../hcui-e2e/page-models/common/header.page';


describe('Create New Style and verify properties', () => {

  const projectName = 'LCC Automation'
  const drawingName = '4PagePDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
        await new NavigationHelper().LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
      };
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Copy Paste Circle Annotation SAME DRAWING via Context Menu and verify properties', () => {
    beforeAll(async () => {

      await _annotationDrawHelper.DrawAnyBasicAnnotation('circle', 'clickAndDrag', xArray, yArray, false);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption(100, 100, 'copy');
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption(400, 100, 'paste');
      await browser.sleep(1000);
    });

    it('should verify annotation AREA property for Pasted Annotation on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 1, 0)).toBe(areaSource);
    });

  });

  describe('Copy Paste Circle Annotation DIFFERENT DRAWING with DIFFERENT SCALE via ShortCut Key and verify properties', () => {
 
    beforeAll(async () => {
      await _annotationDrawHelper.DrawAnyBasicAnnotation('circle', 'clickAndDrag', xArray, yArray, false);
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey(300, 300, 'c');
      await new CanvasToolbarHelper().SelectNewDrawingSetScale('4PagePDF Page 3', '1/16" = 1\'')
      await browser.sleep(500);
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey(500, 500, 'v');
      await browser.sleep(1000);
    });

    it('should verify annotation AREA property for Pasted Annotation on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('area', 0, 0)).toBe(1641.32);
    });
  });
});
