using MEP.automation.core;
using Newtonsoft.Json.Bson;
using OpenQA.Selenium;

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
    private By _byAssociatedLayerStyle = By.CssSelector("div[data-test-field='metadata.styleReferenceId']");
    private By _byCloseLayerSliderButton = By.Id("closeRightCanvasPanelBtn");
    private By _byConfirmImportButton = By.CssSelector("[class=\"btn btn-primary\"]");
    private By _byConfirmLayerDelete = By.Id("modalSubmit");
    private By _byCreateLayerButton = By.CssSelector(".btn-primary");
<<<<<<< Updated upstream
    private By _byCustomLayer = By.XPath("//div[@data-test-field='name' and normalize-space(text())='LCN Auto Layer']");
=======
    private By _byCustomLayer = By.CssSelector("[title='LCN Auto Layer']");
>>>>>>> Stashed changes
    private By _byCustomLayerNoStyle = By.XPath("//div[@data-test-field='nodeName' and contains(text(), 'LCN Auto Layer No Style')]");
    private By _byDefaultStyleComboBox = By.CssSelector("[class=\"dx-item dx-list-item\"]");
    private By _byDefaultStyleDropdown = By.Id("default-style-selector");
    private By _byDefaultStyleOption = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _byDeleteLayerButton = By.Id("deleteButton");
    private By _byEditedCustomLayer = By.XPath("//div[@data-test-field='nodeName' and contains(text(), 'EDITED - LCN Auto Layer')]");
    private By _byEditLayerButton = By.Id("editContainer");
    private By _byImportLayerTemplateButton = By.Id("undefinedContainer");
    private By _byLayerComboBox = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byLayerRows = By.CssSelector("[class=\"dx-row dx-data-row dx-column-lines\"]");
    private By _byLayerTemplateComboBox = By.CssSelector("[class=\"dx-item dx-list-item\"]");
    private By _byLayerTemplateDropdonw = By.CssSelector("[class=\"dx-dropdowneditor-icon\"]");
    private By _byManageLayers = By.CssSelector("#manage-layers");
    private By _byManageLayersList = By.CssSelector("[data-test-field=\"nodeName\"]");
    private By _byManageLayersRightSidePanelButton = By.CssSelector("[data-test-id=\"manageLayers\"]");
    private By _byNewLayerNameField = By.CssSelector("[formcontrolname='name']");
    private By _byToolbarLayerDropdown = By.CssSelector("#canvas-toolbar #layer-selector");

    #endregion By Locators

    #region Methods

    public void ClearNewLayerNameField() => ActionsHelper.Clear(_byNewLayerNameField);

    public void ClickAddNewLayerButton() => ActionsHelper.Click(_byAddNewLayerButton);

    public void ClickAnnotationPropertiesLayerDropdown() => ActionsHelper.Click(_byAnnotationDetailsLayerDropdown);

    public void ClickCloseLayerSliderButton() => ActionsHelper.Click(_byCloseLayerSliderButton);

    public void ClickConfirmImportButton() => ActionsHelper.Click(_byConfirmImportButton);

    public void ClickConfirmLayerDelete() => ActionsHelper.Click(_byConfirmLayerDelete);

    public void ClickCreateLayerButton() => ActionsHelper.Click(_byCreateLayerButton);

    public void ClickDefaultStyleDropdown() => ActionsHelper.Click(_byDefaultStyleDropdown);

    public void ClickDeleteLayerButton() => ActionsHelper.Click(_byDeleteLayerButton);

    public void ClickEditLayerButton() => ActionsHelper.Click(_byEditLayerButton);

    public void ClickImportLayerTemplateButton() => ActionsHelper.Click(_byImportLayerTemplateButton);

    public void ClickLayerDropdown() => ActionsHelper.Click(_byToolbarLayerDropdown);

    public void ClickLayerTemplateDropdown() => ActionsHelper.Click(_byLayerTemplateDropdonw);

    public void ClickManageLayers() => ActionsHelper.Click(_byManageLayers);

    public void ClickManageLayersRightSidePanelButton() => ActionsHelper.Click(_byManageLayersRightSidePanelButton);

    public void ClickOnLayerStyleByName(string layerStyleName) => ActionsHelper.ClickOnEqualText(_byAssociatedLayerStyle, layerStyleName);

    public void ClickSpecificRecordDefaultStyleDropdown(string defaultStyle) => ActionsHelper.ClickOnEqualText(_byDefaultStyleOption, defaultStyle);

    public void ClickSpecificRecordLayerComboBox(string layerName) => ActionsHelper.ClickOnEqualText(_byLayerComboBox, layerName);

    public void ClickSpecificRecordLayerTemplateComboBox(string layerTemplateName) => ActionsHelper.ClickOnEqualText(_byLayerTemplateComboBox, layerTemplateName);

    public void MoveToStyleDropDown() => ActionsHelper.MoveToElement(_byDefaultStyleComboBox);

    public int ReturnCountOfLayersDisplayed() => ActionsHelper.ReturnCount(_byLayerRows);

    public string ReturnTextFromAssociatedLayerStyle(int index) => ActionsHelper.ReturnText(_byAssociatedLayerStyle, index: index);

    public string ReturnTextFromLayerList(int index) => ActionsHelper.ReturnText(_byManageLayersList, index: index);
    public string ReturnCurrentLayerValue() => ActionsHelper.ReturnText(_byToolbarLayerDropdown);

    public void WaitUntilLayerByIndexIsVisible(int index) => WaitHelper.WaitUntilElementAtIndexIsVisible(_byManageLayersList, index: index);

    public void SendKeysNewLayerNameField(string newLayerNameField) => ActionsHelper.SendKeys(_byNewLayerNameField, newLayerNameField);

    public void WaitUntilCloseLayerSliderButtonIsClickable() => WaitHelper.WaitUntilElementIsClickable(_byCloseLayerSliderButton);

    public void WaitUntilCustomLayerIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byCustomLayer);

    public void WaitUntilCustomLayerNoStyleIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byCustomLayerNoStyle);

    public void WaitUntilEditedCustomLayerIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byEditedCustomLayer);

    public void WaitUntilLayerDropdownIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byToolbarLayerDropdown);

    public void WaitUntilLayerNameFieldIsClickable() => WaitHelper.WaitUntilElementIsClickable(_byNewLayerNameField);

    public void WaitUntilLayerSliderIsClosed() => WaitHelper.WaitUntilElementIsInvisible(_byCloseLayerSliderButton);

    public void WaitUntilNewLayerNameFieldIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byNewLayerNameField);
    public void WaitUntilNewLayerNameFieldIsInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byNewLayerNameField);
    public void WaitUntilConfirmImportButtonIsInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byConfirmImportButton);
    #endregion Methods
  }
}
