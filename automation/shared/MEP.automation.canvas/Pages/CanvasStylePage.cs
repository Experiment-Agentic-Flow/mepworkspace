using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.graphicalTakeoff.Pages
{
  class CanvasStylePage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public CanvasStylePage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators
    private By _byStyleComboBox = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byStyleDropdown = By.CssSelector("[class=\"ng-arrow-wrapper\"]");
    #endregion

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> StyleComboBox => WebDriver.FindElements(_byStyleComboBox);
    private IReadOnlyCollection<IWebElement> StyleDropdown => WebDriver.FindElements(_byStyleDropdown);

    #region Methods
    public void ClickAnnotationPropertiesStyleDropdown() => ActionsHelper.Click(StyleDropdown.ElementAt(5));
    public void ClickSpecificRecordStyleComboBox(string styleName) => ActionsHelper.ClickSpecificRecord(StyleComboBox, styleName);
    #endregion
  }
}
