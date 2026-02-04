using MEP.automation.core;
using Newtonsoft.Json.Bson;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Linq;

namespace MEP.automation.drawingCompare.Pages
{
  public class DrawingComparePage : BasePageModel
  {
    private readonly Actions _actions;
    private WebDriverManager _webDriverManager;

    public DrawingComparePage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _actions = new Actions(_webDriverManager.WebDriver);
    }

    #region By Locators

    private By _byCanvasDrawingCompareButton = By.CssSelector("[data-test-id='canvasDrawingCompare']");
    private By _byCompareDrawingsButton = By.Id("compareDrawingsButtonInfoGraphic");
    private By _byCompareDrawingsButtonExisting = By.Id("compareDrawingsButton");
    private By _byCompareToDrawingList = By.CssSelector("[class=\"dx-row dx-data-row dx-row-lines\"]");
    private By _byCopyAllAnnotationsButton = By.Id("copyAllAnnotationsButton");
    private By _byCreateSavedOverlayButton = By.Id("saveOverlayButton");
    private By _byDeleteOverlayButton = By.Id("deleteOverlayButton");
    private By _byDrawingScaleDiffersOkButton = By.Id("okButton");
    private By _byExitButton = By.Id("exitButton");
    private By _byExportOverlayButton = By.Id("drawingComparePanelExportOverlayButton");
    private By _byExportOverlayConfirmButton = By.Id("exportOverlayPopupExportButton");
    private By _byExportSavedOverlayCancelButton = By.CssSelector("[class=\"theme-button-secondary\"]");
    private By _byManualAlignmentButton = By.Id("manualAlignButton");
    private By _byManualAlignmentNextButton = By.Id("nextButton");
    private By _byModalCompareDrawingButton = By.Id("compareDrawingButton");
    private By _byOverlayDrawingName = By.CssSelector("[class=\"drawing-names\"]");
    private By _byOverlayListitem = By.CssSelector(".overlay-list .overlay-item:nth-of-type(1) input[type='checkbox']");
    private By _byRedBlueChannelTransparencyValue = By.CssSelector("[class=\"col-md-1 transparency-value label-font\"]");
    private By _bySavedOverlayHeaderText = By.Id("drawingComparePanelHeaderSubtitle");
    private By _bySavedOverlayInSidePanel = By.CssSelector("[class=\"dx-template-wrapper dx-item-content dx-list-item-content\"]");
    private By _bySavedOverlayName = By.CssSelector(".saved-overlay > div:nth-of-type(1)");
    private By _bySavedOverlayNameOverwriteOKButton = By.Id("modalSubmit");
    private By _bySavedOverlayNameValidation = By.CssSelector("[data-test=\"name-unique-error\"]");
    private By _bySavedOverlaySaveButton = By.Id("modalSubmit");
    private By _bySavedOverlayTextField = By.Id("overlayName");
    private By _bySavedOverlayWarningText = By.CssSelector("[class=\"canvas-alert-text\"]");
    private By _byViewSavedOverlayButton = By.CssSelector("[class=\"dx-switch-handle\"]");
    private By _byOverlayDialog = By.CssSelector("[class=\"overlay-list\"]");

    #endregion By Locators

    #region Methods

    public void ClickCanvasDrawingCompareButton() => ActionsHelper.Click(_byCanvasDrawingCompareButton);

    public void ClickCompareDrawingsButtonExisting() => ActionsHelper.Click(_byCompareDrawingsButtonExisting);

    public void ClickCompareToDrawingByIndex(int index) => ActionsHelper.Click(_byCompareToDrawingList, index: index);

    public void ClickCompareToDrawingsButton() => ActionsHelper.Click(_byCompareDrawingsButton);

    public void ClickCopyAllAnnotationsButton() => ActionsHelper.Click(_byCopyAllAnnotationsButton);

    public void ClickCreateSavedOverlaySaveButton() => ActionsHelper.Click(_byCreateSavedOverlayButton);

    public void ClickDeleteOverlayButton() => ActionsHelper.Click(_byDeleteOverlayButton);

    public void ClickDrawingScaleDiffersOkButton() => ActionsHelper.Click(_byDrawingScaleDiffersOkButton);

    public void ClickExitButton() => ActionsHelper.Click(_byExitButton);

    public void ClickExportOverlayButton() => ActionsHelper.Click(_byExportOverlayButton);

    public void ClickExportOverlayConfirmButton() => ActionsHelper.Click(_byExportOverlayConfirmButton);

    public void ClickExportSavedOverlayCancelButton() => ActionsHelper.Click(_byExportSavedOverlayCancelButton, 1);

    public void ClickManualAlignmentButton() => ActionsHelper.Click(_byManualAlignmentButton);

    public void ClickManualAlignmentNextButton() => ActionsHelper.Click(_byManualAlignmentNextButton);

    public void ClickModalCompareDrawingButton() => ActionsHelper.Click(_byModalCompareDrawingButton);

    public void ClickOverlayListItem(int index) => ActionsHelper.Click(_byOverlayListitem, index: index);

    public void ClickSavedOverlayHeaderText() => ActionsHelper.Click(_bySavedOverlayHeaderText);

    public void ClickSavedOverlayInSidePanel() => ActionsHelper.Click(_bySavedOverlayInSidePanel);

    public void ClickSavedOverlayNameOverwriteOKButton() => ActionsHelper.Click(_bySavedOverlayNameOverwriteOKButton, 1);

    public void ClickSavedOverlaySaveButton() => ActionsHelper.Click(_bySavedOverlaySaveButton);

    public void ClickViewSavedOverlayButton(int index) => ActionsHelper.Click(_byViewSavedOverlayButton, index: index);

    public void IsOverlayListItemVisible() => ActionsHelper.IsElementVisible(_byOverlayListitem);

    public void MoveTransparencySlider(int sliderIndex, int transparencyValue)
    {
      By sliderLocator = GetTransparencySliderLocator(sliderIndex);

      ActionsHelper.ClickWithOffset(sliderLocator, -111, 16);
      for (int i = 0; i < transparencyValue; i++)
      {
        _actions.SendKeys(Keys.Right);
      }
      _actions.Perform();
    }

    public string ReturnTextOverlayDrawingName(int index) => ActionsHelper.ReturnText(_byOverlayDrawingName, index: index);

    public string ReturnTextRedBlueChannelTransparencyValue(int index) => ActionsHelper.ReturnText(_byRedBlueChannelTransparencyValue, index: index);

    public string ReturnTextSavedOverlayName() => ActionsHelper.ReturnText(_bySavedOverlayName);

    public string ReturnTextSavedOverlayNameValidation() => ActionsHelper.ReturnText(_bySavedOverlayNameValidation);

    public string ReturnTextSavedOverlayWarningText() => ActionsHelper.ReturnText(_bySavedOverlayWarningText);

    public void SendKeysSavedOverlay(string text) => ActionsHelper.SendKeys(_bySavedOverlayTextField, text);

    private By GetTransparencySliderLocator(int sliderIndex)
    {
      return By.XPath($"(//input[@type='range' and contains(@class, 'theme-input')])[{sliderIndex + 1}]");
    }

    public void IsOverlayDialogDisplayed() => ActionsHelper.IsElementDisplayed(_byOverlayDialog);

    #endregion Methods
  }
}
