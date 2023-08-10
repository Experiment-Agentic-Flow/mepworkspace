using MEP.automation.core;
using OpenQA.Selenium;
using OpenQA.Selenium.Internal;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class CanvasLayerPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public CanvasLayerPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byAddNewLayerButton = By.Id("addButton");
    private By _byCloseLayerSliderButton = By.Id("btnCloseManageLayer");
    private By _byCreateLayerButton = By.CssSelector(".btn-primary");
    private By _byDefaultStyleComboBox = By.CssSelector("[class=\"dx-item dx-list-item\"]");
    private By _byDefaultStyleDropdown = By.CssSelector("[aria-label=\"Select\"]");
    private By _byLayerComboBox = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byLayerDropdown = By.CssSelector("[class=\"ng-arrow-wrapper\"]");
    private By _byManageLayers = By.CssSelector("#manage-layers");
    private By _byNewLayerNameField = By.CssSelector("[formcontrolname='name']");

    #endregion By Locators

    #region Methods

    public void ClickAddNewLayerButton() => ActionsHelper.Click(_byAddNewLayerButton);

    public void ClickAnnotationPropertiesLayerDropdown() => ActionsHelper.Click(_byLayerDropdown, index: 6);

    public void ClickCloseLayerSliderButton() => ActionsHelper.Click(_byCloseLayerSliderButton);

    public void ClickCreateLayerButton() => ActionsHelper.Click(_byCreateLayerButton);

    public void ClickDefaultStyleDropdown() => ActionsHelper.Click(_byDefaultStyleDropdown);

    public void ClickLayerDropdown() => ActionsHelper.Click(_byLayerDropdown, index: 1);

    public void ClickManageLayers() => ActionsHelper.Click(_byManageLayers);

    public void ClickSpecificRecordDefaultStyleDropdown(string defaultStyle) => ActionsHelper.ClickOnEqualText(_byDefaultStyleComboBox, defaultStyle);

    public void ClickSpecificRecordLayerComboBox(string layerName) => ActionsHelper.ClickOnEqualText(_byLayerComboBox, layerName);

    public void SendKeysNewLayerNameField(string newLayerNameField) => ActionsHelper.SendKeys(_byNewLayerNameField, newLayerNameField);

    public void WaitUntilLayerDropdownIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byLayerDropdown);

    #endregion Methods
  }
}
