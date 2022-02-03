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

  public async CreatePrimaryAutoCountSearchWithParameters(
    sidePanelOption: 'newPrimarySearch' | 'repeatSearch',
    annotationType,
    xArray,
    yArray,
    searchName,
    confidenceSliderValue,
    rotationOption: 'Original Rotation' | '90° Rotations' | 'Custom Rotations',
    customRotationEndValue?,
    customRotationStartValue?,
    intervalSliderValue?
  ) {

    await this.CanvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar(annotationType);
    await browser.sleep(1500);

    switch (sidePanelOption) {
      case 'newPrimarySearch':
        await this.AutoCountPage.ClickNewSearchSidePanelButton();
        await this.DefineAutoCountSearchAreaWithParameters(
          xArray,
          yArray,
          searchName,
          confidenceSliderValue,
          rotationOption,
          customRotationEndValue,
          customRotationStartValue,
          intervalSliderValue
        )

        break;
      case 'repeatSearch':
        await this.AutoCountPage.ClickRepeatSearchSidePanelButton();
        break;
    }
  }

  public async DefineAutoCountSearchAreaWithParameters(
    xArray,
    yArray,
    searchName,
    confidenceSliderValue,
    rotationOption: 'Original Rotation' | '90° Rotations' | 'Custom Rotations',
    customRotationEndValue?,
    customRotationStartValue?,
    intervalSliderValue?
  ) {
    await this.AnnotationHelper.clickAndDragMouseFromOneLocationToAnother(
      xArray[0],
      xArray[1],
      yArray[0],
      yArray[1]
    );
    await this.AutoCountPage.SendKeysCreateSearchNameFieldAutoCount(searchName);
    await this.AutoCountPage.SlideConfidencePercent(confidenceSliderValue);
    await this.AutoCountPage.ClickRotationOptionAutoCountModal();
    await this.AutoCountPage.ClickItemToSelectInRotationOptionDropdown(rotationOption);
    if (rotationOption === 'Custom Rotations') {
      await this.AutoCountPage.CustomRotationEndDegreesSlide(customRotationEndValue);
      await this.AutoCountPage.CustomRotationStartDegreesSlide(customRotationStartValue);
      await browser.sleep(1000);
      await this.AutoCountPage.IntervalDegreesSlide(intervalSliderValue);
    }
    
    await this.AutoCountPage.ClickCreateSearchButtonModalAutoCount();
  }

  public async CreateSecondaryAutoCountSearchWithParameters(
    autoCountPrimarySearchIndex,
    autoCountSecondarySearchIndex,
    xArray,
    yArray,
    searchName,
    confidenceSliderValue,
    rotationOption,
    customRotationEndValue?,
    customRotationStartValue?,
    intervalSliderValue?
  ) {

    await this.AutoCountPage.ClickAutoCountSearchResult(autoCountPrimarySearchIndex);
    await browser.sleep(3000);
    await this.AutoCountPage.ClickSecondarySearchButton(autoCountSecondarySearchIndex);

    await this.DefineAutoCountSearchAreaWithParameters(
      xArray,
      yArray,
      searchName,
      confidenceSliderValue,
      rotationOption,
      customRotationEndValue,
      customRotationStartValue,
      intervalSliderValue
    )
    
    await this.AutoCountPage.ClickCreateSearchButtonModalAutoCount(); 

  }

} // end AutoCountHelper
