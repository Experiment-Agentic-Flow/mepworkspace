using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class GraphicalTakeoffAnnotationPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public GraphicalTakeoffAnnotationPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byAnnotationCanvas = By.Id("canvasContainer");
    private By _byAreaAnnotationButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasToolArea']");
    private By _byArrowAnnotationButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasToolArrow']");
    private By _byAutoCountAnnotationButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasToolAutoCount']");
    private By _byAutoDrawingRenameMenuItem = By.Id("autoRenameMenuItem");
    private By _byCanvasDrawingLegendButton = By.CssSelector("[data-test-id=\"canvasToolLegend\"]");
    private By _byCanvasToolManualCount = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasToolManualCount']");
    private By _byCircleAnnotationButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasToolCircle']");
    private By _byContinueAutoRenameModalButton = By.CssSelector(".theme-button-primary.th-button");
    private By _byContinueAutoRenameSidePanelButton = By.CssSelector("mep-auto-rename-snapshot-selection-panel footer button.theme-button-primary:not([disabled])");
    private By _byDimensionToolButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasToolDimensionLine']");
    private By _byDownloadActiveDrawing = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasDownloadActiveDrawing']");
    private By _byDrawingLegend = By.CssSelector("[data-test-id = \"canvasToolPointText\"]");
    private By _byDrawingLegendClicked = By.CssSelector("[class=\"btn btn-light btnactive active\"][title=\"Deactivate Drawing Legend\"]");
    private By _byDrawingRenameCanvas = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasRenameCurrentDrawing']");
    private By _byDrawingRenameCanvasCommitButton = By.CssSelector("[class=\"btn btn-primary\"]");
    private By _byDrawingRenameCanvasTextField = By.Id("drawingName");
    private By _byFollowTakeoffLink = By.CssSelector("div#hoverPanelDiv a.btn-follow-takeoff-link");
    private By _byFreehandHighlighterButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasFreeHandHighlighter']");
    private By _byLengthAnnotationButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasLengthTakeoff']");
    private By _byLineHighlighterButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasHighlighterLine']");
    private By _byLinkedView = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasLinkedView']");
    private By _byManualDrawingRenameMenuItem = By.Id("manualRenameMenuItem");
    private By _byMeasurementSummaryDownloadButton = By.CssSelector("[data-test-id=\"download-measurement-summary\"]");
    private By _byMeasurementSummaryToolbarButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasMeasurementSummary']");
    private By _byNoteAnnotationButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasToolNote']");
    private By _byPenAnnotationButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasToolPen']");
    private By _byPermanentDeleteButton = By.Id("modalSubmit");
    private By _byPolarModeButton = By.CssSelector(".canvas-toolbar-controls .control-section [data-test-id=\"canvasToolPolar\"]");
    private By _byPolarModeButtonToolTip = By.XPath("//div[contains(@class, 'dx-template-wrapper') and contains(text(), 'Deactivate Polar Mode')]");
    private By _byPolygonAnnotationButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasToolPolygon']");
    private By _byPolygonWorkspaceAnnotationButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasPolygonWorkspace']");
    private By _byRectangleAnnotationButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasToolRectangle']");
    private By _byRectangularWorkspaceButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasRectangleWorkspace']");
    private By _bySelectAllDrawingsCheckBoxModalAutoRename = By.CssSelector("[aria-label='Select all'] > .dx-checkbox-container");
    private By _byShowAnnotationsTooltip = By.XPath("//div[contains(@class, 'dx-template-wrapper') and contains(text(), 'Show Annotations')]");
    private By _byShowHideAnnotationButton = By.CssSelector(".canvas-toolbar-controls .control-section [data-test-id='canvasToolToggleAnnotations']");
    private By _byShowHideCrossHairButton = By.CssSelector(".canvas-toolbar-controls .control-section [data-test-id=\"canvasToolCrosshair\"]");
    private By _byShowHideCrosshairsTooltip = By.XPath("//div[contains(@class, 'dx-template-wrapper') and contains(text(), 'Hide Crosshairs')]");
    private By _byShowHidePointTextButton = By.CssSelector(".canvas-toolbar-controls .control-section [data-test-id=\"canvasToolPointText\"]");
    private By _byShowHidePointTextTooltip = By.XPath("//div[contains(@class, 'dx-template-wrapper') and contains(text(), 'Hide Point Text')]");
    private By _byStyleComboBox = By.CssSelector("[class=\"option-container\"]");
    private By _byToolbarStyleDropdown = By.CssSelector("#canvas-toolbar #style-selector");
    private By _byVerticalLengthCommitButton = By.Id("commitButton");
    private By _byVerticalLengthTextField = By.Id("adderElevationInput");
    private By _byVerticalLengthTextFieldEditable = By.CssSelector(".dx-texteditor-input");
    private By _byUploadImageButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasAddImage']");

    #endregion By Locators

    #region Methods

    public IWebElement AnnotationCanvas()
    {
      IWebElement element = WaitHelper.WaitUntilElementIsClickable(_byAnnotationCanvas);
      return element;
    }

    public void ClickAnnotationDrawTool(string annotationTool)
    {
      switch (annotationTool)
      {
        case "Polar":
          ActionsHelper.Click(_byPolarModeButton);
          break;

        default:
          Console.WriteLine("Annotation Tool is invalid !!!" + annotationTool);
          break;
      }
    }

    public void ClickAnnotationIconDrawToolbar(string annotationType)
    {
      switch (annotationType)
      {
        case "Arrow":
          ActionsHelper.Click(_byArrowAnnotationButton);
          break;

        case "AutoCount":
          ActionsHelper.Click(_byAutoCountAnnotationButton);
          break;

        case "Circle":
          ActionsHelper.Click(_byCircleAnnotationButton);
          break;

        case "Dimension":
          ActionsHelper.Click(_byDimensionToolButton);
          break;

        case "FreehandHighlighter":
          ActionsHelper.Click(_byFreehandHighlighterButton);
          break;

        case "LineHighlighter":
          ActionsHelper.Click(_byLineHighlighterButton);
          break;

        case "LinkedView":
          ActionsHelper.Click(_byLinkedView);
          break;

        case "Pen":
          ActionsHelper.Click(_byPenAnnotationButton);
          break;

        case "Polygon":
          ActionsHelper.Click(_byPolygonAnnotationButton);
          break;

        case "Note":
          ActionsHelper.Click(_byNoteAnnotationButton);
          break;

        case "PolygonWorkspace":
          ActionsHelper.Click(_byPolygonWorkspaceAnnotationButton);
          break;

        case "Rectangle":
          ActionsHelper.Click(_byRectangleAnnotationButton);
          break;

        case "RectangularWorkspace":
          ActionsHelper.Click(_byRectangularWorkspaceButton);
          break;

        case "UnlinkedArea":
          ActionsHelper.Click(_byAreaAnnotationButton);
          break;

        case "UnlinkedLength":
          ActionsHelper.Click(_byLengthAnnotationButton);
          break;

        case "UnlinkedManualCount":
          ActionsHelper.Click(_byCanvasToolManualCount);
          break;

        default:
          Console.WriteLine("Annotation Type is invalid !!!" + annotationType);
          break;
      }
    }

    public void WaitForAutoDrawingRenameMenuItemToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byAutoDrawingRenameMenuItem);

    public void ClickCanvasDrawingLegendButton() => ActionsHelper.Click(_byCanvasDrawingLegendButton);

    public void ClickContinueAutoRenameModalButton() => ActionsHelper.Click(_byContinueAutoRenameModalButton);

    public void ClickContinueAutoRenameSidePanelButton() => ActionsHelper.Click(_byContinueAutoRenameSidePanelButton);

    public void ClickDrawingDownloadButton() => ActionsHelper.Click(_byDownloadActiveDrawing);

    public void ClickDrawingLegendButton() => ActionsHelper.Click(_byDrawingLegend);

    public void ClickDrawingRenameButtonCanvas() => ActionsHelper.Click(_byDrawingRenameCanvas);

    public void ClickDrawingRenameCommitButtonCanvas() => ActionsHelper.Click(_byDrawingRenameCanvasCommitButton);

    public void ClickDrawingRenameTextFieldCanvas() => ActionsHelper.Click(_byDrawingRenameCanvasTextField);

    public void ClickFollowTakeoffLink() => ActionsHelper.Click(_byFollowTakeoffLink);

    public void ClickLinkedViewLinkText() => ActionsHelper.Click(_byFollowTakeoffLink);

    public void ClickManualDrawingRenameMenuItem() => ActionsHelper.Click(_byManualDrawingRenameMenuItem);

    public void ClickMeasurementSummaryDownloadButton() => ActionsHelper.Click(_byMeasurementSummaryDownloadButton);

    public void ClickMeasurementSummaryToolbarButton() => ActionsHelper.Click(_byMeasurementSummaryToolbarButton);

    public void ClickPermanentlyDeleteButton()
    {
      ActionsHelper.Click(_byPermanentDeleteButton);
      WaitHelper.PowerNap("large");
    }

    public void ClickPolarModeButton() => ActionsHelper.Click(_byPolarModeButton);

    public void ClickRenameDrawingButton() => ActionsHelper.ClickOnEqualText(By.TagName("button"), "Rename Drawings");

    public void ClickSelectAllDrawingsCheckBoxModalAutoRename() => ActionsHelper.Click(_bySelectAllDrawingsCheckBoxModalAutoRename);

    public void ClickShowHideAnnotationButton() => ActionsHelper.Click(_byShowHideAnnotationButton);

    public void ClickShowHideCrossHairButton() => ActionsHelper.Click(_byShowHideCrossHairButton);

    public void ClickShowHidePointTextButton() => ActionsHelper.Click(_byShowHidePointTextButton);

    public void ClickSpecificRecordStyleComboBox(string styleName) => ActionsHelper.ClickOnEqualText(_byStyleComboBox, styleName);

    public void ClickStyleDropdownToolbar() => ActionsHelper.Click(_byToolbarStyleDropdown);

    public void ClickVerticalLengthCommitButton() => ActionsHelper.Click(_byVerticalLengthCommitButton);

    public void ClickVerticalLengthTextField() => ActionsHelper.Click(_byVerticalLengthTextField);

    public void IsDisplayedLinkedViewLinkText() => ActionsHelper.IsElementDisplayed(_byFollowTakeoffLink);

    public bool IsDrawingLegendClicked() => ActionsHelper.IsElementDisplayed(_byDrawingLegendClicked, Times.THREE_SECONDS);

    public string ReturnTextLinkedViewLinkText() => ActionsHelper.ReturnText(_byFollowTakeoffLink);

    public string ReturnToolTipTextCanvasDrawingLegendButton() => ActionsHelper.ReturnAttributeValue(_byCanvasDrawingLegendButton, "title");

    public string ReturnToolTipTextCrosshairButton()
    {
      ActionsHelper.MoveToElement(_byShowHideCrossHairButton);
      var fullText = ActionsHelper.ReturnText(_byShowHideCrosshairsTooltip);
      var cleanedText = fullText.Split(new[] { "  " }, StringSplitOptions.None)[0].Trim();
      return cleanedText;
    }

    public string ReturnToolTipTextPolarModeButton()
    {
      ActionsHelper.MoveToElement(_byPolarModeButton);
      return ActionsHelper.ReturnText(_byPolarModeButtonToolTip);
    }

    public string ReturnToolTipTextShowHideAnnotationButton()
    {
      ActionsHelper.MoveToElement(_byShowHideAnnotationButton);
      return ActionsHelper.ReturnText(_byShowAnnotationsTooltip);
    }

    public string ReturnToolTipTextShowHidePointTextButton()
    {
      ActionsHelper.MoveToElement(_byShowHidePointTextButton);
      return ActionsHelper.ReturnText(_byShowHidePointTextTooltip);
    }

    public void SendKeysDrawingRenameTextField(string updatedDrawingName)
    {
      ActionsHelper.Clear(_byDrawingRenameCanvasTextField);
      ActionsHelper.SendKeys(_byDrawingRenameCanvasTextField, updatedDrawingName);
    }

    public void SendKeysVerticalLengthTextField(string verticalLengthValue)
    {
      ActionsHelper.Clear(_byVerticalLengthTextFieldEditable);
      ActionsHelper.SendKeys(_byVerticalLengthTextFieldEditable, verticalLengthValue);
    }

    public string ReturnCurrentStyleValue() => ActionsHelper.ReturnText(_byToolbarStyleDropdown);

    public void ClickAddImageButton() => ActionsHelper.Click(_byUploadImageButton);

    public void ClickAutoDrawingRenameMenuItem()
    {
      var element = _webDriverManager.WebDriver.FindElement(_byAutoDrawingRenameMenuItem);
      ((IJavaScriptExecutor)_webDriverManager.WebDriver).ExecuteScript("arguments[0].click();", element);
    }


    #endregion Methods
  }
}
