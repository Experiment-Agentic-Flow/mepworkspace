import { browser, by, protractor, element } from 'protractor/built';
import { AllDrawingsPage } from '../../page-models/allDrawings.page';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { BrowserWaitHelper } from '../../../hcui-e2e/common/helpers/common/browser-wait.helper';
import { DrawingPage } from '../../../hcui-e2e/page-models/estimates/drawings/drawings.page';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { ExpectedConditions } from 'protractor';

export class PerformanceHelper {
  constructor() {
    this.AllDrawingsPage = new AllDrawingsPage();
    this.AnnotationHelper = new AnnotationHelper();
    this.AnnotationSidePanelPage = new AnnotationSidePanelPage();
    this.BrowserWaitHelper = new BrowserWaitHelper();
    this.DrawingPage = new DrawingPage();
  }
  AllDrawingsPage: AllDrawingsPage;
  AnnotationHelper: AnnotationHelper;
  AnnotationSidePanelPage: AnnotationSidePanelPage;
  BrowserWaitHelper: BrowserWaitHelper;
  DrawingPage: DrawingPage;

  public async drawingUploadPerformanceTest(fileName, drawingCount) {
    let timeout = 3600000; // 1 hour to accommodate 800 page upload test

    await this.AllDrawingsPage.SelectFilesButton.sendKeys(
      await require('path').resolve('common_e2e_files/pdfs', fileName)
    );
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(
      this.DrawingPage.drawingUploadedDateTime.get(drawingCount - 1),
      timeout
    );
  }

  public async ClickAtLocationUntilAnnotationSelected(xCoord, yCoord) {
    for (let i = 0; i < 3000; i++) {
      await this.AnnotationHelper.moveMouseToXYCoordLeftClick(xCoord, yCoord);
      try {
        await this.BrowserWaitHelper.BrowserWaitUntilVisibilityOf(
          this.AnnotationSidePanelPage.annotationSidePanelHeader,
          100
        );
        break;
      } catch (error) {
        continue;
      }
    }
  }
} // end PerformanceHelper
