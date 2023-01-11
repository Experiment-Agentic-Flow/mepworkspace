using MEP.automation.core;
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

    // By Elements
    private By _byAreaQuantity = By.CssSelector("#annotation-content div:nth-of-type(1) > .annotation-detail-value");
    private By _byAdderValueField = By.Id("editAdderElevation");
    private By _byAnnotationType = By.CssSelector(".annotation-type > span:first-child");
    private By _byAnnotationStateBadge = By.ClassName("annotation-badge");
    private By _byFillColor = By.XPath("//div[contains(@class,'colors-container')]//div[contains(@class,'pick-color') and contains(.,'Fill')]//input");
    private By _byIncludeInCheckBox = By.CssSelector(".include-in-checkbox");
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

    // IWebElement elements
    private IWebElement AreaQuantity => WebDriver.FindElement(_byAreaQuantity);
    private IWebElement AdderValueField => WebDriver.FindElement(_byAdderValueField);
    private IWebElement AnnotationType => WebDriver.FindElement(_byAnnotationType);
    private IWebElement AnnotationStateBadge => WebDriver.FindElement(_byAnnotationStateBadge);
    private IWebElement FillColorValue => WebDriver.FindElement(_byFillColor);
    private IWebElement IncludeInCheckBox => WebDriver.FindElement(_byIncludeInCheckBox);
    private IWebElement StyleDropdown => WebDriver.FindElement(_byStyleDropdown);
    private IWebElement StyleDropdownValue => WebDriver.FindElement(_byStyleDropdownValue);
    private IWebElement LayerDropdown => WebDriver.FindElement(_byLayerDropdown);
    private IWebElement LayerDropdownValue => WebDriver.FindElement(_byLayerDropdown).FindElement(_byLayerDropdownValue);
    private IWebElement LineStyle => WebDriver.FindElement(_byLineStyle);
    private IWebElement OutlineColorValue => WebDriver.FindElement(_byOutlineColor);
    private IWebElement PerimeterQuantity => WebDriver.FindElement(_byPerimeterQuantity);
    private IWebElement TotalCount => WebDriver.FindElement(_byTotalCount);
    private IWebElement TotalLength => WebDriver.FindElement(_byTotalLength);
    private IWebElement TotalSegments => WebDriver.FindElement(_byTotalSegments);
    private IWebElement StrokeWidth => WebDriver.FindElement(_byStrokeWidth);
    private IWebElement Transparency => WebDriver.FindElement(_byTransparency);
    private IWebElement TotalManualCount => WebDriver.FindElement(_byTotalManualCount);
    private IWebElement UserName => WebDriver.FindElement(_byUserName);
    private IWebElement WorkspaceNameField => WebDriver.FindElement(_byWorkspaceNameField);
    private IWebElement WorkspaceScaleField => WebDriver.FindElement(_byWorkspaceScaleField);

    // Methods
    public void ClickIncludeInCheckBox() => ActionsHelper.Click(IncludeInCheckBox);
    public string ReturnTextAreaQuantity() => ActionsHelper.ReturnText(AreaQuantity, _byAreaQuantity);
    public string ReturnTextAdderValueField() => ActionsHelper.ReturnAttributeValue(AdderValueField, _byAdderValueField, "value");
    public string ReturnTextAnnotationType() => ActionsHelper.ReturnTextByLocator(_byAnnotationType);
    public string ReturnTextAnnotationState() => ActionsHelper.ReturnText(AnnotationStateBadge, _byAnnotationStateBadge);
    public string ReturnTextFillColorValue() => ActionsHelper.ReturnAttributeValue(FillColorValue, _byFillColor, "value");
    public bool ReturnIsSelectedIncludeInCheckbox() => ActionsHelper.ReturnIsElementSelected(IncludeInCheckBox, _byIncludeInCheckBox);
    public string ReturnTextStyleDropdown() => ActionsHelper.ReturnText(StyleDropdown, _byStyleDropdown);
    public string ReturnTextStyleDropdownValue() => ActionsHelper.ReturnText(StyleDropdownValue, _byStyleDropdownValue);
    public string ReturnTextLayerDropdown() => ActionsHelper.ReturnText(LayerDropdown, _byLayerDropdown);
    public string ReturnTextLayerDropdownValue() => ActionsHelper.ReturnText(LayerDropdownValue, _byLayerDropdownValue);
    public string ReturnTextLineStyleValueField() => ActionsHelper.ReturnAttributeValue(LineStyle, _byLineStyle, "value");
    public string ReturnTextOutlineColorValue() => ActionsHelper.ReturnAttributeValue(OutlineColorValue, _byOutlineColor, "value");
    public string ReturnTextPerimeterQuantity() => ActionsHelper.ReturnText(PerimeterQuantity, _byPerimeterQuantity);
    public string ReturnTextTotalCount() => ActionsHelper.ReturnText(TotalCount, _byTotalCount);
    public string ReturnTextTotalLength() => ActionsHelper.ReturnText(TotalLength, _byTotalLength);
    public string ReturnTextTotalSegments() => ActionsHelper.ReturnText(TotalSegments, _byTotalSegments);
    public string ReturnTextStrokeWidthValueField() => ActionsHelper.ReturnAttributeValue(StrokeWidth, _byStrokeWidth, "value");
    public string ReturnTextTransparency() => ActionsHelper.ReturnText(Transparency, _byTransparency);
    public string ReturnTextTotalManualCount() => ActionsHelper.ReturnText(TotalManualCount, _byTotalManualCount);
    public string ReturnTextUserName() => ActionsHelper.ReturnText(UserName, _byUserName);
    public string ReturnTextWorkspaceNameField() => ActionsHelper.ReturnAttributeValue(WorkspaceNameField, _byWorkspaceNameField, "value");
    public string ReturnTextWorkspaceScaleField() => ActionsHelper.ReturnText(WorkspaceScaleField, _byWorkspaceScaleField);
    public void SendKeysVerticalTakeoffValueField(string verticalValue) => ActionsHelper.ClearAndSendKeys(AdderValueField, verticalValue);
  }
}
