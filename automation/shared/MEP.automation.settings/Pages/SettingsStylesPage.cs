<<<<<<< HEAD
=======
using MEP.automation.core.Helpers;
>>>>>>> develop
using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.settings.Pages
{
    public class SettingsStylesPage : BasePageModel
    {
    private WebDriverManager _webDriverManager;
    public SettingsStylesPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    // By Elements
    private By _byConfirmStyleDeletionButton = By.Id("modalSubmit");
    private By _byCreateDefinedStyleButton = By.CssSelector("button:nth-of-type(2)");
    private By _byCreateNewStyleButton = By.XPath("//button[contains(.,'Create Style')]");
    private By _byDeleteStyleButton = By.Id("deleteButton");
    private By _byHighlighterWidth = By.CssSelector("[formcontrolname='highlighterWidth']");
    private By _byLinePatternDropdown = By.CssSelector("[aria-label=\"Select\"]");
    private By _byLinePatternComboBox = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _byPointSizeField = By.CssSelector("[formcontrolname='pointSize']");
    private By _byPointStyleComboBox = By.CssSelector("[class=\"dx-template-wrapper dx-item-content dx-list-item-content\"]");
    private By _byPointStyleDropdown = By.CssSelector("[aria-label=\"Select\"]");
    private By _byPointTextField = By.CssSelector("[formcontrolname='pointText']");
    private By _bySettingsStyleTab = By.CssSelector(".dx-tabs-wrapper > div:nth-of-type(3) .label-weight");
    private By _byStyleNameField = By.CssSelector("[formcontrolname='name']");
    private By _byStrokeWidthField = By.CssSelector("[formcontrolname='strokeWidth']");
    private By _byStylesListSearchField = By.CssSelector("[aria-label='Search in the data grid']");
    private By _byStylesListRow = By.CssSelector("[data-test-field=\"name\"]");

    // IWebElement elements
    private IWebElement ConfirmDeleteStyleButton => WebDriver.FindElement(_byConfirmStyleDeletionButton);
    private IWebElement CreateDefinedStyleButton => WebDriver.FindElement(_byCreateDefinedStyleButton);
    private IWebElement CreateNewStyleButton => WebDriver.FindElement(_byCreateNewStyleButton);
    private IWebElement DeleteStyleButton => WebDriver.FindElement(_byDeleteStyleButton);
    private IWebElement HighlighterWidthField => WebDriver.FindElement(_byHighlighterWidth);
    private IWebElement PointSizeField => WebDriver.FindElement(_byPointSizeField);
    private IWebElement PointTextField => WebDriver.FindElement(_byPointTextField);
    private IWebElement SettingsStyleTab => WebDriver.FindElement(_bySettingsStyleTab);
    private IWebElement StyleNameField => WebDriver.FindElement(_byStyleNameField);
    private IWebElement StylesListSearchField => WebDriver.FindElement(_byStylesListSearchField);

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> LinePatternDropdown => WebDriver.FindElements(_byLinePatternDropdown);
    private IReadOnlyCollection<IWebElement> LinepatternComboBox => WebDriver.FindElements(_byLinePatternComboBox);
    private IReadOnlyCollection<IWebElement> PointStyleComboBox => WebDriver.FindElements(_byPointStyleComboBox);
    private IReadOnlyCollection<IWebElement> PointStyleDropdown => WebDriver.FindElements(_byPointStyleDropdown);
    private IReadOnlyCollection<IWebElement> StrokeWidthField => WebDriver.FindElements(_byStrokeWidthField);
    private IReadOnlyCollection<IWebElement> StylesListRow => WebDriver.FindElements(_byStylesListRow);

    // Methods
    public void ClickCreateDefinedStyleButton() => ActionsHelper.Click(CreateDefinedStyleButton);
    public void ClickCreateNewStyleButton() => ActionsHelper.Click(CreateNewStyleButton);
    public void SendKeysHighlighterWidth(string highlighterWidth) => ActionsHelper.ClearAndSendKeys(HighlighterWidthField, highlighterWidth);
    public void SendKeysPointSizeField(string pointSize) => ActionsHelper.ClearAndSendKeys(PointSizeField, pointSize);
    public void ClickPointStyleDropdown() => ActionsHelper.Click(PointStyleDropdown.ElementAt(0));
    public void ClickSpecificRecordStylePointStyleDropdown(string pointStyle) => ActionsHelper.ClickSpecificRecord(PointStyleComboBox, pointStyle);
    public void SendKeysPointTextField(string pointText) => ActionsHelper.SendKeys(PointTextField, pointText);
    public void ClickSettingsStyleTab() => ActionsHelper.Click(SettingsStyleTab);
    public void SendKeysStyleNameField(string styleNameField) => ActionsHelper.SendKeys(StyleNameField, styleNameField);
    public void SendKeysStrokeWidthField(string strokeWidthField) => ActionsHelper.ClearAndSendKeys(StrokeWidthField.ElementAt(1), strokeWidthField);
    public void ClickLinePatternDropdown() => ActionsHelper.Click(LinePatternDropdown.ElementAt(1));
    public void ClickSpecificRecordLinePatternInDropdown(string linePattern) => ActionsHelper.ClickSpecificRecord(LinepatternComboBox, linePattern);
    public void SendKeysStylesListSearchField(string styleName) => ActionsHelper.SendKeys(StylesListSearchField, styleName);
    public void ClickFirstRowInStylesList() => ActionsHelper.Click(StylesListRow.ElementAt(0));
    public void ClickDeleteStyleButton() => ActionsHelper.Click(DeleteStyleButton);
    public void ClickConfirmDeleteStyleButton() => ActionsHelper.Click(ConfirmDeleteStyleButton);
  }
}
