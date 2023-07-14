using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class GraphicalTakeoffAnnotationSidePanelPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public GraphicalTakeoffAnnotationSidePanelPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byAreaQuantity = By.CssSelector("#annotation-content div:nth-of-type(1) > .annotation-detail-value");
    private By _byAdderValueField = By.Id("editAdderElevation");
    private By _byAnnotationType = By.CssSelector(".annotation-type > span:first-child");
    private By _byAnnotationDetailsTitle = By.CssSelector("#annotationPropertiesSlider > #sidePanel > .header > .side-panel-title");
    private By _byAnnotationStateBadge = By.ClassName("annotation-badge");
    private By _byFillColor = By.XPath("//div[contains(@class,'colors-container')]//div[contains(@class,'pick-color') and contains(.,'Fill')]//input");
    private By _byIncludeInCheckBox = By.CssSelector(".include-in-checkbox");
    private By _byLineColor = By.XPath("//div[contains(@class,'colors-container')]//div[contains(@class,'pick-color') and contains(.,'Line')]//input");
    private By _byNoteTextField = By.Id("updateNoteTextInput");
    private By _byStyleDropdown = By.CssSelector("#style-selector > div > div > div.ng-value > span.ng-value-label");
    private By _byStyleDropdownValue = By.XPath("//div[@id='form-group']//span[@class='ng-value-label']");
    private By _byLayerDropdown = By.Id("layer-selector");
    private By _byLayerDropdownValue = By.XPath("//div[@id='layer-section']//span[@class='ng-value-label']");
    private By _byLineStyle = By.CssSelector("[formcontrolname='linePattern'] .dx-texteditor-input");
    private By _byOutlineColor = By.XPath("//div[contains(@class,'colors-container')]//div[contains(@class,'pick-color') and contains(.,'Outline')]//input");
    private By _byPerimeterQuantity = By.CssSelector("#annotation-content div:nth-of-type(2) > .annotation-detail-value");
    private By _byTotalCount = By.CssSelector("#annotation-content > div:nth-of-type(5) > .annotation-detail-value");
    private By _byTotalLength = By.CssSelector("#annotation-content > div:nth-of-type(4) > .annotation-detail-value");
    private By _byTotalManualCount = By.CssSelector("#annotation-content > div:nth-of-type(4) > .annotation-detail-value");
    private By _byTotalSegments = By.CssSelector("#annotation-content > div:nth-of-type(6) > .annotation-detail-value");
    private By _byStrokeWidth = By.CssSelector("[formcontrolname='strokeWidth']");
    private By _byTransparency = By.CssSelector(".label-font");
    private By _byUserName = By.CssSelector("#annotation-content > div.annotation-details > span");
    private By _byWorkspaceNameField = By.Id("updateWorkspaceNameInput");
    private By _byWorkspaceScaleField = By.Id("updateWorkspaceScaleInput");

    #endregion

    // IWebElement elements
    private IWebElement IncludeInCheckBox => WebDriver.FindElement(_byIncludeInCheckBox);

    #region Methods

    public void ClickIncludeInCheckBox() => ActionsHelper.Click(_byIncludeInCheckBox);
    public string ReturnTextAreaQuantity() => ActionsHelper.ReturnText(_byAreaQuantity);
    public string ReturnTextAdderValueField() => ActionsHelper.ReturnAttributeValue(_byAdderValueField, "value");
    public string ReturnTextAnnotationType() => ActionsHelper.ReturnText(_byAnnotationType);
    public string ReturnTextAnnotationState() => ActionsHelper.ReturnText(_byAnnotationStateBadge);
    public string ReturnTextFillColorValue() => ActionsHelper.ReturnAttributeValue(_byFillColor, "value");
    public string ReturnTextLineColorValue() => ActionsHelper.ReturnAttributeValue(_byLineColor, "value");
    public bool ReturnIsSelectedIncludeInCheckbox() => ActionsHelper.ReturnIsElementSelected(_byIncludeInCheckBox);
    public string ReturnTextStyleDropdown() => ActionsHelper.ReturnText(_byStyleDropdown);
    public string ReturnTextStyleDropdownValue() => ActionsHelper.ReturnText(_byStyleDropdownValue);
    public string ReturnTextLayerDropdown() => ActionsHelper.ReturnText(_byLayerDropdown);
    public string ReturnTextLayerDropdownValue() => ActionsHelper.ReturnText(_byLayerDropdownValue);
    public string ReturnTextLineStyleValueField() => ActionsHelper.ReturnAttributeValue(_byLineStyle, "value");
    public string ReturnTextNoteText() => ActionsHelper.ReturnAttributeValue(_byNoteTextField, "value");
    public string ReturnTextOutlineColorValue() => ActionsHelper.ReturnAttributeValue(_byOutlineColor, "value");
    public string ReturnTextPerimeterQuantity() => ActionsHelper.ReturnText(_byPerimeterQuantity);
    public string ReturnTextTotalCount() => ActionsHelper.ReturnText(_byTotalCount);
    public string ReturnTextTotalLength() => ActionsHelper.ReturnText(_byTotalLength);
    public string ReturnTextTotalSegments() => ActionsHelper.ReturnText(_byTotalSegments);
    public string ReturnTextStrokeWidthValueField() => ActionsHelper.ReturnAttributeValue(_byStrokeWidth, "value");
    public string ReturnTextTransparency() => ActionsHelper.ReturnText(_byTransparency);
    public string ReturnTextTotalManualCount() => ActionsHelper.ReturnText(_byTotalManualCount);
    public string ReturnTextUserName() => ActionsHelper.ReturnText(_byUserName);
    public string ReturnTextWorkspaceNameField() => ActionsHelper.ReturnAttributeValue(_byWorkspaceNameField, "value");
    public string ReturnTextWorkspaceScaleField() => ActionsHelper.ReturnText(_byWorkspaceScaleField);
    public void SendKeysVerticalTakeoffValueField(string verticalValue)
    {
      ActionsHelper.Clear(_byAdderValueField);
      ActionsHelper.SendKeys(_byAdderValueField, verticalValue);
    }
    public void WaitAnnotationDetailsTitleToBeVisible() => ActionsHelper.IsElementVisible(_byAnnotationDetailsTitle);
    public void WaitForIncludeInCheckBoxToBeVisible() => ActionsHelper.IsElementVisible(_byIncludeInCheckBox);

    

    #endregion
  }
}
