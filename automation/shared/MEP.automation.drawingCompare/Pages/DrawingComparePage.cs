using MEP.automation.core;
using Newtonsoft.Json.Bson;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.drawingCompare.Pages
{
  public class DrawingComparePage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public DrawingComparePage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byCanvasDrawingCompareButton = By.CssSelector("[title='Drawing Compare']");
    private By _byCompareDrawingsButton = By.Id("compareDrawingsButtonInfoGraphic");
    private By _byCompareToDrawingList = By.CssSelector("[class=\"dx-row dx-data-row dx-row-lines\"]");
    private By _byCopyAllAnnotationsButton = By.Id("copyAllAnnotationsButton");
    private By _byCreateSavedOverlayButton = By.Id("saveOverlayButton");
    private By _byDrawingScaleDiffersOkButton = By.Id("okButton");
    private By _byExitButton = By.Id("exitButton");
    private By _byManualAlignmentButton = By.Id("manualAlignButton");
    private By _byManualAlignmentNextButton = By.Id("nextButton");
    private By _byModalCompareDrawingButton = By.Id("compareDrawingButton");
    private By _byOverlayDrawingName = By.CssSelector("[class=\"drawing-names\"]");
    private By _bySavedOverlayName = By.CssSelector(".saved-overlay > div:nth-of-type(1)");
    private By _bySavedOverlaySaveButton = By.Id("modalSubmit");
    private By _bySavedOverlayWarningText = By.CssSelector("[class=\"canvas-alert-text\"]");
    private By _byViewSavedOverlayButton = By.CssSelector("[class=\"dx-switch-handle\"]");

    #endregion By Locators

    #region Methods

    public void ClickCanvasDrawingCompareButton() => ActionsHelper.Click(_byCanvasDrawingCompareButton);

    public void ClickCompareToDrawingByIndex(int index) => ActionsHelper.Click(_byCompareToDrawingList, index: index);

    public void ClickCompareToDrawingsButton() => ActionsHelper.Click(_byCompareDrawingsButton);

    public void ClickCopyAllAnnotationsButton() => ActionsHelper.Click(_byCopyAllAnnotationsButton);

    public void ClickCreateSavedOverlaySaveButton() => ActionsHelper.Click(_byCreateSavedOverlayButton);

    public void ClickDrawingScaleDiffersOkButton() => ActionsHelper.Click(_byDrawingScaleDiffersOkButton);

    public void ClickExitButton() => ActionsHelper.Click(_byExitButton);

    public void ClickManualAlignmentButton() => ActionsHelper.Click(_byManualAlignmentButton);

    public void ClickManualAlignmentNextButton() => ActionsHelper.Click(_byManualAlignmentNextButton);

    public void ClickModalCompareDrawingButton() => ActionsHelper.Click(_byModalCompareDrawingButton);

    public void ClickSavedOverlaySaveButton() => ActionsHelper.Click(_bySavedOverlaySaveButton);

    public void ClickViewSavedOverlayButton(int index) => ActionsHelper.Click(_byViewSavedOverlayButton, index: index);

    public string ReturnTextOverlayDrawingName(int index) => ActionsHelper.ReturnText(_byOverlayDrawingName, index: index);

    public string ReturnTextSavedOverlayName() => ActionsHelper.ReturnText(_bySavedOverlayName);

    public string ReturnTextSavedOverlayWarningText() => ActionsHelper.ReturnText(_bySavedOverlayWarningText);

    #endregion Methods
  }
}
