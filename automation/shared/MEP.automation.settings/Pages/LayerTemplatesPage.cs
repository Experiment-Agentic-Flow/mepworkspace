using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.settings.Pages
{
  public class LayerTemplatesPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public LayerTemplatesPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byAddLayerButton = By.CssSelector("[class=\"btn btn-primary\"]");
    private By _byCancelCreateNewlayerTemplateButton = By.CssSelector("[class=\"btn btn-secondary\"]");
    private By _byConfirmDeleteLayerTemplateButton = By.Id("modalSubmit");
    private By _byCreateNewLayerTemplateButton = By.Id("add-layer-template-button");
    private By _byDeleteLayerButton = By.CssSelector(".add-layers-table-body .remove-layer-button");
    private By _byDeleteLayerTemplateButton = By.Id("layer-templates-list-delete-button");
    private By _byDescriptionTextField = By.CssSelector("[placeholder=\"Enter Description\"]");
    private By _byEditLayerTemplateTemplateButton = By.Id("layer-templates-list-edit-button");
    private By _byErrorMessagesNewLayerTemplate = By.CssSelector(".theme-input-error-message");
    private By _byIndustryComboBox = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _byIndustryDropdown = By.Id("industry-selector");
    private By _byLayerTemplateListName = By.CssSelector("[data-test-field=\"name\"]");
    private By _byLayerTemplateListRowProperty = By.CssSelector("[class=\"text-truncate dx-template-wrapper\"]");

    private By _byLayerTemplateNameField = By.CssSelector("[placeholder=\"Enter Name\"]");

    private By _byLayerTemplatesLink = By.CssSelector("li:has(> #canvasSettings\\.layerTemplatesSettings)");

    private By _byLayerTextField = By.CssSelector("[formcontrolname=\"layerName\"]");

    private By _bySaveTemplateButton = By.CssSelector("[class=\"btn btn-primary\"]");

    private By _byStyleComboBox = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");

    private By _byStyleDropdownIcon = By.CssSelector("[class=\"dx-dropdowneditor-icon\"]");

    private By _byLayerTemplateListRow(int index) => By.CssSelector($"div[data-test-row='{index}']");

    private By _byLayerTemplateListRowDescription(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}'][data-test-field='description']");

    private By _byLayerTemplateListRowIndustry(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}'][data-test-field='industries']");

    private By _byLayerTemplateListRowName(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}'][data-test-field='name']");

    #endregion By Locators

    #region Methods

    public void ClickAddLayerButton() => ActionsHelper.Click(_byAddLayerButton);

    public void ClickCancelCreateNewlayerTemplateButton() => ActionsHelper.Click(_byCancelCreateNewlayerTemplateButton);

    public void ClickConfirmDeleteLayerTemplateButton() => ActionsHelper.Click(_byConfirmDeleteLayerTemplateButton);

    public void ClickCreateNewLayerTemplateButton() => ActionsHelper.Click(_byCreateNewLayerTemplateButton);

    public void ClickDeleteLayerButton() => ActionsHelper.Click(_byDeleteLayerButton, index: 2);

    public void ClickDeleteLayerTemplateButton() => ActionsHelper.Click(_byDeleteLayerTemplateButton);

    public void ClickEditLayerTemplateTemplateButton() => ActionsHelper.Click(_byEditLayerTemplateTemplateButton);

    public void ClickIndustryDropdown() => ActionsHelper.Click(_byIndustryDropdown);

    public void ClickLayerTemplateListRow(int index) => ActionsHelper.Click(_byLayerTemplateListRow(index));

    public void ClickLayerTemplateListRowByName(string layerTemplate) => ActionsHelper.ClickOnEqualText(_byLayerTemplateListName, layerTemplate);

    public void ClickLayerTemplatesLink() => ActionsHelper.Click(_byLayerTemplatesLink, 0);

    public void ClickSaveTemplateButton() => ActionsHelper.Click(_bySaveTemplateButton, index: 1);

    public void ClickSpecificRecordIndustryDropdown(string industry) => ActionsHelper.ClickOnEqualText(_byIndustryComboBox, industry);

    public void ClickSpecificRecordStyleDropdown(string style) => ActionsHelper.ClickOnEqualText(_byStyleComboBox, style);

    public void ClickStyleDropdownIcon(int index) => ActionsHelper.Click(_byStyleDropdownIcon, index: index);

    public int ReturnCountOfAllLayerTemplatesDisplayed() => ActionsHelper.ReturnCount(_byLayerTemplateListName, 5000);

    public string ReturnTextErrorMessagesNewLayerTemplate(int index) => ActionsHelper.ReturnText(_byErrorMessagesNewLayerTemplate, index: index);

    //public string ReturnTextLayerTemplateListRowDescription(int index) => ActionsHelper.ReturnText(_byLayerTemplateListRowProperty, index: index);
    public string ReturnTextLayerTemplateListRowDescription(int index) => ActionsHelper.ReturnText(_byLayerTemplateListRowDescription(index));

    //public string ReturnTextLayerTemplateListRowIndustry(int index) => ActionsHelper.ReturnText(_byLayerTemplateListRowProperty, index: index);
    public string ReturnTextLayerTemplateListRowIndustry(int index) => ActionsHelper.ReturnText(_byLayerTemplateListRowIndustry(index));

    //public string ReturnTextLayerTemplateListRowName(int index) => ActionsHelper.ReturnText(_byLayerTemplateListRowProperty, index: index);
    public string ReturnTextLayerTemplateListRowName(int index) => ActionsHelper.ReturnText(_byLayerTemplateListRowName(index));

    public void SendKeysDescriptionTextField(string description)
    {
      ActionsHelper.Clear(_byDescriptionTextField);
      ActionsHelper.SendKeys(_byDescriptionTextField, description);
    }

    public void SendKeysLayerTemplateNameField(string layerTemplateName)
    {
      ActionsHelper.Clear(_byLayerTemplateNameField);
      ActionsHelper.SendKeys(_byLayerTemplateNameField, layerTemplateName);
    }

    public void SendKeysLayerTextField(string layer, int index) => ActionsHelper.SendKeys(_byLayerTextField, layer, index: index);

    public bool WaitUntilLayerTemplateListRowVisible(string layerTemplate) => ActionsHelper.IsElementTextPresent(_byLayerTemplateListName, layerTemplate, 1000);

    #endregion Methods
  }
}
