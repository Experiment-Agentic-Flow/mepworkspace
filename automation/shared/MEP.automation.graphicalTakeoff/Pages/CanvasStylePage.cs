using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.graphicalTakeoff.Pages
{
  internal class CanvasStylePage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public CanvasStylePage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byStyleComboBox = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byStyleDropdown = By.CssSelector("[class=\"ng-arrow-wrapper\"]");

    #endregion By Locators

    #region Methods

    public void ClickAnnotationPropertiesStyleDropdown() => ActionsHelper.Click(_byStyleDropdown, index: 6);

    public void ClickSpecificRecordStyleComboBox(string styleName) => ActionsHelper.ClickOnEqualText(_byStyleComboBox, styleName);

    #endregion Methods
  }
}
