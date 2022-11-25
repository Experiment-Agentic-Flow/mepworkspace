using MEP.automation.core.Helpers;
using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;
using OpenQA.Selenium.Interactions;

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
    private By _byCustomLCNStyle = By.CssSelector("[title='_LCN AUTO STYLE']");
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
    private By _byTransparencySlider = By.CssSelector(".custom-style-container [formcontrolname='transparency']");
    private By _byPickLineColorSelector = By.CssSelector(".custom-style-content div:nth-of-type(1) > .colorPicker");
    private By _byPickLineColorRed = By.CssSelector(".custom-style-content > .row > div:nth-of-type(1) div:nth-of-type(12)");
    private By _byPickHighlighterColorSelector = By.CssSelector(".custom-style-content div:nth-of-type(2) > .colorPicker");
    private By _byPickHighlighterColorGreen = By.CssSelector(".custom-style-content > .row > div:nth-of-type(2) div:nth-of-type(15)");
    private By _byPickPointColorSelector = By.CssSelector(".custom-style-content div:nth-of-type(3) > .colorPicker");
    private By _byPickPointColorOrange = By.CssSelector(".custom-style-content div:nth-of-type(3) div:nth-of-type(13)");
    private By _byPickFillColorSelector = By.CssSelector(".custom-style-content div:nth-of-type(4) > .colorPicker");
    private By _byPickFillColorBlue = By.CssSelector(".custom-style-content div:nth-of-type(4) div:nth-of-type(18)");

    // IWebElement elements
    private IWebElement ConfirmDeleteStyleButton => WebDriver.FindElement(_byConfirmStyleDeletionButton);
    private IWebElement CreateDefinedStyleButton => WebDriver.FindElement(_byCreateDefinedStyleButton);
    private IWebElement CreateNewStyleButton => WebDriver.FindElement(_byCreateNewStyleButton);
    private IWebElement CustomLCNStyle => WebDriver.FindElement(_byCustomLCNStyle);
    private IWebElement DeleteStyleButton => WebDriver.FindElement(_byDeleteStyleButton);
    private IWebElement HighlighterWidthField => WebDriver.FindElement(_byHighlighterWidth);
    private IWebElement PointSizeField => WebDriver.FindElement(_byPointSizeField);
    private IWebElement PointTextField => WebDriver.FindElement(_byPointTextField);
    private IWebElement SettingsStyleTab => WebDriver.FindElement(_bySettingsStyleTab);
    private IWebElement StyleNameField => WebDriver.FindElement(_byStyleNameField);
    private IWebElement StylesListSearchField => WebDriver.FindElement(_byStylesListSearchField);
    private IWebElement TransparencySlider => WebDriver.FindElement(_byTransparencySlider);
    private IWebElement PickLineColorSelector => WebDriver.FindElement(_byPickLineColorSelector);
    private IWebElement PickLineColorRed => WebDriver.FindElement(_byPickLineColorRed);
    private IWebElement PickHighlighterColorSelector => WebDriver.FindElement(_byPickHighlighterColorSelector);
    private IWebElement PickHighlighterColorGreen => WebDriver.FindElement(_byPickHighlighterColorGreen);
    private IWebElement PickPointColorSelector => WebDriver.FindElement(_byPickPointColorSelector);
    private IWebElement PickPointColorOrange => WebDriver.FindElement(_byPickPointColorOrange);
    private IWebElement PickFillColorSelector => WebDriver.FindElement(_byPickFillColorSelector);
    private IWebElement PickFillColorBlue => WebDriver.FindElement(_byPickFillColorBlue);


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
    public void ClickSettingsStyleTab() => ActionsHelper.Click(_bySettingsStyleTab);
    public void SendKeysStyleNameField(string styleNameField) => ActionsHelper.SendKeys(StyleNameField, styleNameField);
    public void SendKeysStrokeWidthField(string strokeWidthField) => ActionsHelper.ClearAndSendKeys(StrokeWidthField.ElementAt(1), strokeWidthField);
    public void ClickLinePatternDropdown() => ActionsHelper.Click(LinePatternDropdown.ElementAt(1));
    public void ClickSpecificRecordLinePatternInDropdown(string linePattern) => ActionsHelper.ClickSpecificRecord(LinepatternComboBox, linePattern);
    public void SendKeysStylesListSearchField(string styleName) => ActionsHelper.SendKeys(StylesListSearchField, styleName);
    public void ClickFirstRowInStylesList() => ActionsHelper.Click(StylesListRow.ElementAt(0));
    public void ClickDeleteStyleButton() => ActionsHelper.Click(DeleteStyleButton);
    public void ClickConfirmDeleteStyleButton() => ActionsHelper.Click(ConfirmDeleteStyleButton);
    
    public void MoveTransparencySlider(int transparencySliderValue)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(TransparencySlider, transparencySliderValue, 16).Click().Perform();
    }
    public void ClickPickLineColorSelector() => ActionsHelper.Click(PickLineColorSelector);
    public void ClickPickLineColorRed() => ActionsHelper.Click(PickLineColorRed);
    public void ClickPickHighlighterColorSelector() => ActionsHelper.Click(PickHighlighterColorSelector);
    public void ClickPickHighlighterColorGreen() => ActionsHelper.Click(PickHighlighterColorGreen);
    public void ClickPickPointColorSelector() => ActionsHelper.Click(PickPointColorSelector);
    public void ClickPickPointColorOrange() => ActionsHelper.Click(PickPointColorOrange);
    public void ClickPickFillColorSelector() => ActionsHelper.Click(PickFillColorSelector);
    public void ClickPickFillColorBlue() => ActionsHelper.Click(PickFillColorBlue);
    public void ClickCustomLcnStyle() => ActionsHelper.Click(CustomLCNStyle);
    public bool IsLcnCustomStyleVisible() => ActionsHelper.IsElementVisible(_byCustomLCNStyle, 1000);
  }
}
