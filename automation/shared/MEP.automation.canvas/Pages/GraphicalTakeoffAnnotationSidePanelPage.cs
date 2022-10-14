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
    private By _styleDropdown = By.CssSelector("#style-selector > div > div > div.ng-value > span.ng-value-label");
    private By _layerDropdown = By.Id("layer-selector");
    private By _annotationType = By.ClassName("annotation-type");
    private By _userName = By.CssSelector("#annotation-content > div.annotation-details > span");
    private By _areaQuantity = By.CssSelector("#annotation-content > div:nth-child(3) > div:nth-child(1) > span");
    private By _perimeterQuantity = By.CssSelector("#annotation-content > div:nth-child(3) > div:nth-child(2) > span");
    private By _totalLength = By.CssSelector("#annotation-content > div:nth-of-type(3) > .annotation-detail-value");
    private By _totalCount = By.CssSelector("#annotation-content > div:nth-of-type(4) > .annotation-detail-value");
    private By _byTotalManualCount = By.CssSelector("#annotation-content > div:nth-of-type(3) > .annotation-detail-value");
    private By _totalSegments = By.CssSelector("#annotation-content > div:nth-of-type(5) > .annotation-detail-value");
    private By _unlinkedState = By.CssSelector(".annotation-badge");
    private By _newSearchAutoCountButton = By.Id("newSearchButton");
    private By _byAdderValueField = By.Id("editAdderElevation");
    private By _byIncludeInCheckBox = By.CssSelector(".include-in-checkbox");
    private By _byWorkspaceNameField = By.Id("updateWorkspaceNameInput");
    private By _byWorkspaceScaleField = By.Id("updateWorkspaceScaleInput");

    // IWebElement elements
    private IWebElement styleDropdown => WebDriver.FindElement(_styleDropdown);
    private IWebElement layerDropdown => WebDriver.FindElement(_layerDropdown);
    private IWebElement annotationType => WebDriver.FindElement(_annotationType);
    private IWebElement userName => WebDriver.FindElement(_userName);
    private IWebElement areaQuantity => WebDriver.FindElement(_areaQuantity);
    private IWebElement perimeterQuantity => WebDriver.FindElement(_perimeterQuantity);
    private IWebElement totalLength => WebDriver.FindElement(_totalLength);
    private IWebElement totalCount => WebDriver.FindElement(_totalCount);
    private IWebElement totalSegments => WebDriver.FindElement(_totalSegments);
    private IWebElement unlinkedState => WebDriver.FindElement(_unlinkedState);
    private IWebElement newSearchAutoCountButton => WebDriver.FindElement(_newSearchAutoCountButton);
    private IWebElement AdderValueField => WebDriver.FindElement(_byAdderValueField);
    private IWebElement IncludeInCheckBox => WebDriver.FindElement(_byIncludeInCheckBox);
    private IWebElement TotalManualCount => WebDriver.FindElement(_byTotalManualCount);
    private IWebElement WorkspaceNameField => WebDriver.FindElement(_byWorkspaceNameField);
    private IWebElement WorkspaceScaleField => WebDriver.FindElement(_byWorkspaceScaleField);

    // Methods
    public string ReturnTextStyleDropdown() => ActionsHelper.ReturnText(styleDropdown, _styleDropdown);
    public string ReturnTextLayerDropdown() => ActionsHelper.ReturnText(layerDropdown, _layerDropdown);
    public string ReturnTextAnnotationType() => ActionsHelper.ReturnText(annotationType, _annotationType);
    public string ReturnTextUserName() => ActionsHelper.ReturnText(userName, _userName);
    public string ReturnTextAreaQuantity() => ActionsHelper.ReturnText(areaQuantity, _areaQuantity);
    public string ReturnTextPerimeterQuantity() => ActionsHelper.ReturnText(perimeterQuantity, _perimeterQuantity);
    public string ReturnTextTotalLength() => ActionsHelper.ReturnText(totalLength, _totalLength);
    public string ReturnTextTotalCount() => ActionsHelper.ReturnText(totalCount, _totalCount);
    public string ReturnTextTotalSegments() => ActionsHelper.ReturnText(totalSegments, _totalSegments);
    public string ReturnTextUnlinkedState() => ActionsHelper.ReturnText(unlinkedState, _unlinkedState);
    public void NewSearchAutoCountButton() => ActionsHelper.Click(newSearchAutoCountButton);
    public string ReturnTextAdderValueField() => ActionsHelper.ReturnAttributeValue(AdderValueField, _byAdderValueField, "value");
    public bool ReturnIsSelectedIncludeInCheckbox() => ActionsHelper.ReturnIsElementSelected(IncludeInCheckBox, _byIncludeInCheckBox);
    public void ClickIncludeInCheckBox() => ActionsHelper.Click(IncludeInCheckBox);
    public string ReturnTextTotalManualCount() => ActionsHelper.ReturnText(TotalManualCount, _byTotalManualCount);
    public string ReturnTextWorkspaceNameField() => ActionsHelper.ReturnAttributeValue(WorkspaceNameField, _byWorkspaceNameField, "value");
    public string ReturnTextWorkspaceScaleField() => ActionsHelper.ReturnText(WorkspaceScaleField, _byWorkspaceScaleField);
  }
}
