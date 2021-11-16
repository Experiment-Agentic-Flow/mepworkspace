import { browser } from 'protractor';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AutoCountPage } from '../../page-models/autoCount.page';
import { CanvasAnnotationToolbarPage } from '../../page-models/canvasAnnotationToolbar.page';

export class AutoCountHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
    this.AutoCountPage = new AutoCountPage();
    this.CanvasAnnotationToolbarPage = new CanvasAnnotationToolbarPage();
  }
  AnnotationHelper: AnnotationHelper;
  AutoCountPage: AutoCountPage;
  CanvasAnnotationToolbarPage: CanvasAnnotationToolbarPage;

  public async DefineAutoCountSearchAreaWithParameters(
    sidePanelOption: 'newSearch' | 'repeatSearch',
    annotationType,
    xArray,
    yArray,
    primarySearchName,
    confidenceSlideValue,
    rotationOption: 'Original Rotation' | '90° Rotations' | 'Custom Rotations',
    customRotationStartValue?,
    customRotationEndValue?,
    intervalSlideValue?
  ) {
    switch (sidePanelOption) {
      case 'newSearch':
        await this.CanvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar(annotationType);
        await browser.sleep(1000);
        await this.AutoCountPage.ClickNewSearchSidePanelButton();
        await this.AnnotationHelper.clickAndDragMouseFromOneLocationToAnother(
          xArray[0],
          xArray[1],
          yArray[0],
          yArray[1]
        );
        await this.AutoCountPage.SendKeysCreateSearchNameFieldAutoCount(primarySearchName);
        await this.AutoCountPage.SlideConfidencePercent(confidenceSlideValue);
        await this.AutoCountPage.ClickRotationOptionAutoCountModal();
        await this.AutoCountPage.ClickItemToSelectInRotationOptionDropdown(rotationOption);
        if (rotationOption === 'Custom Rotations') {
          await this.AutoCountPage.CustomRotationStartDegreesSlide(customRotationStartValue);
          await this.AutoCountPage.CustomRotationEndDegreesSlide(customRotationEndValue);
          await this.AutoCountPage.IntervalDegreesSlide(intervalSlideValue);
        }
        break;
      case 'repeatSearch':
        await this.AutoCountPage.ClickRepeatSearchSidePanelButton();
        break;
    }
  }

  public async CreateNewPrimaryAutoCountSearchWithParameters(
    xArray,
    yArray,
    primarySearchName,
    confidenceSlideValue,
    rotationOption,
    customRotationStartValue?,
    customRotationEndValue?,
    intervalSlideValue?
  ) {
    await this.DefineAutoCountSearchAreaWithParameters(
      'newSearch',
      'autoCount',
      xArray,
      yArray,
      primarySearchName,
      confidenceSlideValue,
      rotationOption,
      customRotationStartValue,
      customRotationEndValue,
      intervalSlideValue
    );
    await this.AutoCountPage.ClickCreateSearchButtonModalAutoCount();
  }
} // end AutoCountHelper
