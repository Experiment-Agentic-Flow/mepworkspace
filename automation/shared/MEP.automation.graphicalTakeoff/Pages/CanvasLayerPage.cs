using DocumentFormat.OpenXml.Bibliography;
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
    private By _byAnnotationDetailsLayerDropdown = By.CssSelector("#layer-section #layer-selector .ng-select-container .ng-arrow-wrapper");
    private By _byCloseLayerSliderButton = By.Id("closeRightCanvasPanelBtn");
    private By _byConfirmImportButton = By.CssSelector("[class=\"btn btn-primary\"]");
    private By _byCreateLayerButton = By.CssSelector(".btn-primary");
    private By _byCustomLayer = By.XPath("//div[@data-test-field='nodeName' and contains(text(), 'LCN Auto Layer')]");
    private By _byDefaultStyleComboBox = By.CssSelector("[class=\"dx-item dx-list-item\"]");
    private By _byDefaultStyleDropdown = By.CssSelector("[aria-label=\"Select\"]");
    private By _byDefaultStyleOption = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _byImportLayerTemplateButton = By.Id("undefinedContainer");
    private By _byLayerComboBox = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byLayerTemplateComboBox = By.CssSelector("[class=\"dx-item dx-list-item\"]");
    private By _byLayerTemplateDropdonw = By.CssSelector("[class=\"dx-dropdowneditor-icon\"]");
    private By _byManageLayers = By.CssSelector("#manage-layers");
    private By _byManageLayersList = By.CssSelector("[data-test-field=\"nodeName\"]");
    private By _byNewLayerNameField = By.CssSelector("[formcontrolname='name']");
    private By _byToolbarLayerDropdown = By.CssSelector("#canvas-toolbar #layer-selector");

    #endregion By Locators

    #region Methods

    public void ClickAddNewLayerButton() => ActionsHelper.Click(_byAddNewLayerButton);

    public void ClickAnnotationPropertiesLayerDropdown() => ActionsHelper.Click(_byAnnotationDetailsLayerDropdown);

    public void ClickCloseLayerSliderButton() => ActionsHelper.Click(_byCloseLayerSliderButton);

    public void ClickConfirmImportButton() => ActionsHelper.Click(_byConfirmImportButton);

    public void ClickCreateLayerButton() => ActionsHelper.Click(_byCreateLayerButton);

    public void ClickDefaultStyleDropdown() => ActionsHelper.Click(_byDefaultStyleDropdown);

    public void ClickImportLayerTemplateButton() => ActionsHelper.Click(_byImportLayerTemplateButton);

    public void ClickLayerDropdown() => ActionsHelper.Click(_byToolbarLayerDropdown);

    public void ClickLayerTemplateDropdown() => ActionsHelper.Click(_byLayerTemplateDropdonw);

    public void ClickManageLayers() => ActionsHelper.Click(_byManageLayers);

    public void ClickSpecificRecordDefaultStyleDropdown(string defaultStyle) => ActionsHelper.ClickOnEqualText(_byDefaultStyleOption, defaultStyle);

    public void ClickSpecificRecordLayerComboBox(string layerName) => ActionsHelper.ClickOnEqualText(_byLayerComboBox, layerName);

    public void ClickSpecificRecordLayerTemplateComboBox(string layerTemplateName) => ActionsHelper.ClickOnEqualText(_byLayerTemplateComboBox, layerTemplateName);

    public void MoveToStyleDropDown() => ActionsHelper.MoveToElement(_byDefaultStyleComboBox);

    public string ReturnTextFromLayerList(int index) => ActionsHelper.ReturnText(_byManageLayersList, index: index);

    public void SendKeysNewLayerNameField(string newLayerNameField) => ActionsHelper.SendKeys(_byNewLayerNameField, newLayerNameField);

    public void WaitUntilCloseLayerSliderButtonIsClickable() => WaitHelper.WaitUntilElementIsClickable(_byCloseLayerSliderButton);

    public void WaitUntilCustomLayerIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byCustomLayer);

    public void WaitUntilLayerDropdownIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byToolbarLayerDropdown);

    #endregion Methods
  }
}
