using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;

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
    private By _createDefinedStyleButton = By.CssSelector("button:nth-of-type(2)");
    private By _createNewStyleButton = By.XPath("//button[contains(.,'Create Style')]");
    private By _highlighterWidth = By.CssSelector("[formcontrolname='highlighterWidth']");
    private By _linePatternDropdown = By.CssSelector("[formcontrolname='linePattern']");
    private By _pointSizeField = By.CssSelector("[formcontrolname='pointSize']");
    private By _pointTextField = By.CssSelector("[formcontrolname='pointText']");
    private By _settingsStyleTab = By.CssSelector(".dx-tabs-wrapper > div:nth-of-type(3) .label-weight");
    private By _styleNameField = By.CssSelector("[formcontrolname='name']");
    private By _stylePointStyleDropdown = By.CssSelector(".point-style-field-container > .col");
    private By _strokeWidthField = By.CssSelector("[placeholder='Enter Stroke Width']"); 

    // IWebElement elements
    private IWebElement CreateDefinedStyleButton => WebDriver.FindElement(_createDefinedStyleButton);
    private IWebElement CreateNewStyleButton => WebDriver.FindElement(_createNewStyleButton);
    private IWebElement HighlighterWidth => WebDriver.FindElement(_highlighterWidth);
    private IWebElement PointSizeField => WebDriver.FindElement(_pointSizeField);
    private IWebElement PointTextField => WebDriver.FindElement(_pointTextField);
    private IWebElement SettingsStyleTab => WebDriver.FindElement(_settingsStyleTab);
    private IWebElement StyleNameField => WebDriver.FindElement(_styleNameField);
    private IWebElement StrokeWidthField => WebDriver.FindElement(_strokeWidthField);

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> LinePatternDropdown => WebDriver.FindElements(_linePatternDropdown);
    private IReadOnlyCollection<IWebElement> StylePointStyleDropdown => WebDriver.FindElements(_stylePointStyleDropdown);

    // Methods
    public void ClickCreateDefinedStyleButton() => ActionsHelper.Click(CreateDefinedStyleButton);
    public void ClickCreateNewStyleButton() => ActionsHelper.Click(CreateNewStyleButton);
    public void SendKeysHighlighterWidth(string highlighterWidth) => ActionsHelper.ClearAndSendKeys(HighlighterWidth, highlighterWidth);
    public void SendKeysPointSizeField(string pointSize) => ActionsHelper.ClearAndSendKeys(PointSizeField, pointSize);
    public void SendKeysPointTextField(string pointSize) => ActionsHelper.SendKeys(PointTextField, pointSize);
    public void ClickSettingsStyleTab() => ActionsHelper.Click(SettingsStyleTab);
    public void SendKeysStyleNameField(string styleNameField) => ActionsHelper.SendKeys(StyleNameField, styleNameField);
    public void SendKeysStrokeWidthField(string strokeWidthField) => ActionsHelper.ClearAndSendKeys(StrokeWidthField, strokeWidthField);
    public void ClickSpecificRecordLinePatternInDropdown(string linePattern) => ActionsHelper.ClickSpecificRecord(LinePatternDropdown, linePattern);
    public void ClickSpecificRecordStylePointStyleDropdown(string pointStyle) => ActionsHelper.ClickSpecificRecord(StylePointStyleDropdown, pointStyle);
  }
}
