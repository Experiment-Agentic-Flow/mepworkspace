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
    private By _byAdderValueField = By.Id("editAdderElevation");
    private By _byAnnotationType = By.ClassName("annotation-type");
    private By _byAreaQuantity = By.CssSelector("#annotation-content > div:nth-child(3) > div:nth-child(1) > span");
    private By _byIncludeInCheckBox = By.CssSelector(".include-in-checkbox");
    private By _byLayerDropdown = By.Id("layer-selector");
    private By _byLinkedAnnotationStateBadge = By.CssSelector("[class=\"annotation-badge linked-item\"]");
    private By _byNewSearchAutoCountButton = By.Id("newSearchButton");
    private By _byPerimeterQuantity = By.CssSelector("#annotation-content > div:nth-child(3) > div:nth-child(2) > span");
    private By _byStyleDropdown = By.CssSelector("#style-selector > div > div > div.ng-value > span.ng-value-label");
    private By _byTotalCount = By.CssSelector("#annotation-content > div:nth-of-type(4) > .annotation-detail-value");
    private By _byTotalLength = By.CssSelector("#annotation-content > div:nth-of-type(3) > .annotation-detail-value");
    private By _byTotalManualCount = By.CssSelector("#annotation-content > div:nth-of-type(3) > .annotation-detail-value");
    private By _byTotalSegments = By.CssSelector("#annotation-content > div:nth-of-type(5) > .annotation-detail-value");
    private By _byUnlinkedAnnotationStateBadge = By.CssSelector("[class=\"annotation-badge unlinked-item\"]");
    private By _byUserName = By.CssSelector("#annotation-content > div.annotation-details > span");
    private By _byWorkspaceNameField = By.Id("updateWorkspaceNameInput");
    private By _byWorkspaceScaleField = By.Id("updateWorkspaceScaleInput");

    // IWebElement elements
    private IWebElement AdderValueField => WebDriver.FindElement(_byAdderValueField);
    private IWebElement annotationType => WebDriver.FindElement(_byAnnotationType);
    private IWebElement areaQuantity => WebDriver.FindElement(_byAreaQuantity);
    private IWebElement IncludeInCheckBox => WebDriver.FindElement(_byIncludeInCheckBox);
    private IWebElement layerDropdown => WebDriver.FindElement(_byLayerDropdown);
    private IWebElement LinkedAnnotationStateBadge => WebDriver.FindElement(_byLinkedAnnotationStateBadge);
    private IWebElement newSearchAutoCountButton => WebDriver.FindElement(_byNewSearchAutoCountButton);
    private IWebElement perimeterQuantity => WebDriver.FindElement(_byPerimeterQuantity);
    private IWebElement styleDropdown => WebDriver.FindElement(_byStyleDropdown);
    private IWebElement totalCount => WebDriver.FindElement(_byTotalCount);
    private IWebElement totalLength => WebDriver.FindElement(_byTotalLength);
    private IWebElement TotalManualCount => WebDriver.FindElement(_byTotalManualCount);
    private IWebElement totalSegments => WebDriver.FindElement(_byTotalSegments);
    private IWebElement UnlinkedAnnotationStateBadge => WebDriver.FindElement(_byUnlinkedAnnotationStateBadge);
    private IWebElement userName => WebDriver.FindElement(_byUserName);
    private IWebElement WorkspaceNameField => WebDriver.FindElement(_byWorkspaceNameField);
    private IWebElement WorkspaceScaleField => WebDriver.FindElement(_byWorkspaceScaleField);

    // Methods
    public void ClickIncludeInCheckBox() => ActionsHelper.Click(IncludeInCheckBox);
    public void NewSearchAutoCountButton() => ActionsHelper.Click(newSearchAutoCountButton);
    public bool ReturnIsSelectedIncludeInCheckbox() => ActionsHelper.ReturnIsElementSelected(IncludeInCheckBox, _byIncludeInCheckBox);
    public string ReturnTextAdderValueField() => ActionsHelper.ReturnAttributeValue(AdderValueField, _byAdderValueField, "value");
    public string ReturnTextAnnotationType() => ActionsHelper.ReturnText(annotationType, _byAnnotationType);
    public string ReturnTextAreaQuantity() => ActionsHelper.ReturnText(areaQuantity, _byAreaQuantity);
    public string ReturnTextLayerDropdown() => ActionsHelper.ReturnText(layerDropdown, _byLayerDropdown);
    public string ReturnTextLinkedState() => ActionsHelper.ReturnText(LinkedAnnotationStateBadge, _byLinkedAnnotationStateBadge);
    public string ReturnTextPerimeterQuantity() => ActionsHelper.ReturnText(perimeterQuantity, _byPerimeterQuantity);
    public string ReturnTextStyleDropdown() => ActionsHelper.ReturnText(styleDropdown, _byStyleDropdown);
    public string ReturnTextTotalCount() => ActionsHelper.ReturnText(totalCount, _byTotalCount);
    public string ReturnTextTotalLength() => ActionsHelper.ReturnText(totalLength, _byTotalLength);
    public string ReturnTextTotalManualCount() => ActionsHelper.ReturnText(TotalManualCount, _byTotalManualCount);
    public string ReturnTextTotalSegments() => ActionsHelper.ReturnText(totalSegments, _byTotalSegments);
    public string ReturnTextUnlinkedState() => ActionsHelper.ReturnText(UnlinkedAnnotationStateBadge, _byUnlinkedAnnotationStateBadge);
    public string ReturnTextUserName() => ActionsHelper.ReturnText(userName, _byUserName);
    public string ReturnTextWorkspaceNameField() => ActionsHelper.ReturnAttributeValue(WorkspaceNameField, _byWorkspaceNameField, "value");
    public string ReturnTextWorkspaceScaleField() => ActionsHelper.ReturnText(WorkspaceScaleField, _byWorkspaceScaleField);
  }
}
