using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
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

    #region By Locators

    private By __byHighlighterWidth = By.CssSelector("[data-test-field=\"highlighterWidth\"]");
    private By _byAddStylesButton = By.CssSelector("[class=\"theme-button-primary\"]");
    private By _byCancelButtonCreateStyle = By.CssSelector("[class=\"btn btn-secondary\"]");
    private By _byCanvasLCNStyle = By.CssSelector("[title='_CanvasStyle']");
    private By _byCloseButtonCreateStyle = By.CssSelector("[class=\"dx-icon dx-icon-close\"]");
    private By _byColorPicker = By.CssSelector("[class=\"colorPicker color-picker-box ng-untouched ng-pristine ng-valid\"]");
    private By _byCompanyJobStylesLink = By.CssSelector("[class=\"nav-item\"]");
    private By _byConfirmStyleDeletionButton = By.Id("modalSubmit");
    private By _byCreateDefinedStyleButton = By.CssSelector("[class='btn btn-primary']");
    private By _byCreateNewStyleButton = By.Id("createButton");
    private By _byCustomLCNStyle = By.CssSelector("[title='_LCN AUTO STYLE']");
    private By _byDeleteStyleButton = By.Id("deleteButton");
    private By _byDuplicatedCustomStyle = By.CssSelector("[title='_DuplicatedCompanyStyle']");
    private By _ByDuplicateStyleButton = By.CssSelector("[class=\"ticons ticons-file_copy action-icon btn image-button\"]");
    private By _byEditLCNStyle = By.CssSelector("[title='_EditNameStyle']");
    private By _byEditStyleButton = By.Id("editButton");
    private By _byHighlighterWidth = By.CssSelector("[formcontrolname='highlighterWidth']");
    private By _byImportStylesButton = By.CssSelector("[class=\"btn btn-secondary action-button\"]");
    private By _byIndustryComboBox = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _byIndustryDropdown = By.Id("industry-selector");
    private By _byLinePattern = By.CssSelector("[formcontrolname=\"linePattern\"] .dx-texteditor-input");
    private By _byLinePatternComboBox = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _byLinePatternDropdown = By.CssSelector("[class=\"dx-dropdowneditor-icon\"]");
    private By _byPickFillColorBlue = By.CssSelector(".custom-style-content div:nth-of-type(4) div:nth-of-type(18)");
    private By _byPickFillColorOrange = By.XPath("//div[@class='color-picker open']//div[13]");
    private By _byPickFillColorSelector = By.CssSelector(".custom-style-content div:nth-of-type(4) > .colorPicker");
    private By _byPickHighlighterColorGreen = By.CssSelector(".custom-style-content > .row > div:nth-of-type(2) div:nth-of-type(15)");
    private By _byPickHighlighterColorRed = By.CssSelector(".custom-style-content > .row > div:nth-of-type(2) div:nth-of-type(12)");
    private By _byPickHighlighterColorSelector = By.CssSelector(".custom-style-content div:nth-of-type(2) > .colorPicker");
    private By _byPickLineColorGreen = By.CssSelector(".custom-style-content > .row > div:nth-of-type(1) div:nth-of-type(15)");
    private By _byPickLineColorRed = By.CssSelector(".cp-preset-colors-class > div:nth-of-type(12)");
    private By _byPickLineColorSelector = By.CssSelector(".custom-style-content div:nth-of-type(1) > .colorPicker");
    private By _byPickPointColorBlue = By.CssSelector(".custom-style-content div:nth-of-type(3) div:nth-of-type(18)");
    private By _byPickPointColorOrange = By.XPath("//div[@class='color-picker open']//div[13]");
    private By _byPickPointColorSelector = By.CssSelector(".custom-style-content div:nth-of-type(3) > .colorPicker");
    private By _byPointSizeField = By.CssSelector("[formcontrolname='pointSize']");
    private By _byPointSizeText = By.CssSelector("[data-test-field=\"pointSize\"]");
    private By _byPointStyleComboBox = By.CssSelector("[class=\"dx-template-wrapper dx-item-content dx-list-item-content\"]");
    private By _byPointStyleDropdown = By.CssSelector("[class=\"dx-dropdowneditor-icon\"]");
    private By _byPointStyleText = By.CssSelector("[class=\"dx-texteditor-input\"]");
    private By _byPointTextField = By.CssSelector("[placeholder=\"Enter Point Text\"]");
    private By _byPointTextFieldCustomText = By.CssSelector("[formcontrolname=\"pointText\"]");
    private By _bySelectAllCompanyStylesCheckBox = By.CssSelector("[class=\"dx-checkbox-container\"]");
    private By _bySettingsOverlayDisabled = By.CssSelector("[class=\"dx-overlay-wrapper dx-popup-wrapper style-dialog dx-overlay-shader\"]");
    private By _bySettingsStyleTab = By.CssSelector("[class=\"navigation-link\"]");
    private By _byStrokeWidthField = By.CssSelector("[placeholder='Enter Stroke Width']");
    private By _byStrokeWidthText = By.CssSelector("[data-test-field=\"strokeWidth\"]");
    private By _byStyleCreationDialog = By.ClassName("custom-style-container");
    private By _byStyleNameField = By.CssSelector("[placeholder=\"Enter Name\"]");
    private By _byStyleNameText = By.CssSelector("[data-test-field=\"name\"]");
    private By _byStylesListRow = By.CssSelector("[data-test-field=\"name\"]");
    private By _byStylesListSearchField = By.CssSelector("[aria-label='Search in the data grid']");
    private By _byTransparencySlider = By.CssSelector(".custom-style-container [formcontrolname='transparency']");

    #endregion By Locators

    // IWebElement elements
    private IWebElement TransparencySlider => WebDriver.FindElement(_byTransparencySlider);

    #region Methods

    public void ClearEditPointTextField() => ActionsHelper.Clear(_byPointTextField);

    public void ClearEditStyleNameField() => ActionsHelper.Clear(_byStyleNameField);

    public void ClearStylesListSearchField() => ActionsHelper.Clear(_byStylesListSearchField);

    public void ClickAddStylesButton() => ActionsHelper.Click(_byAddStylesButton);

    public void ClickCancelButtonCreateStyle() => ActionsHelper.Click(_byCancelButtonCreateStyle);

    public void ClickCanvasLcnStyle() => ActionsHelper.Click(_byCanvasLCNStyle);

    public void ClickCloseButtonCreateStyle() => ActionsHelper.Click(_byCloseButtonCreateStyle);

    public void ClickCompanyStylesLink() => ActionsHelper.ClickOnEqualText(_byCompanyJobStylesLink, "COMPANY");

    public void ClickConfirmDeleteStyleButton() => ActionsHelper.Click(_byConfirmStyleDeletionButton);

    public void ClickCreateDefinedStyleButton() => ActionsHelper.Click(_byCreateDefinedStyleButton);

    public void ClickCreateNewStyleButton() => ActionsHelper.Click(_byCreateNewStyleButton);

    public void ClickCustomLcnStyle() => ActionsHelper.Click(_byCustomLCNStyle);

    public void ClickDeleteStyleButton() => ActionsHelper.Click(_byDeleteStyleButton);

    public void ClickDuplicatedCustomStyle() => ActionsHelper.Click(_byDuplicatedCustomStyle);

    public void ClickDuplicateStyleButton() => ActionsHelper.Click(_ByDuplicateStyleButton);

    public void ClickEditLcnStyle() => ActionsHelper.Click(_byEditLCNStyle);

    public void ClickEditStyleButton() => ActionsHelper.Click(_byEditStyleButton);

    public void ClickFirstRowInStylesList() => ActionsHelper.Click(_byStylesListRow, index: 0);

    public void ClickImportStylesButton() => ActionsHelper.Click(_byImportStylesButton);

    public void ClickIndustryDropdown() => ActionsHelper.Click(_byIndustryDropdown);

    public void ClickJobStylesLink() => ActionsHelper.ClickOnEqualText(_byCompanyJobStylesLink, "JOB");

    public void ClickLinePatternDropdown() => ActionsHelper.Click(_byLinePatternDropdown, index: 2);

    public void ClickPickFillColorBlue() => ActionsHelper.Click(_byPickFillColorBlue);

    public void ClickPickFillColorOrange() => ActionsHelper.Click(_byPickFillColorOrange);

    public void ClickPickFillColorSelector() => ActionsHelper.Click(_byPickFillColorSelector);

    public void ClickPickHighlighterColorGreen() => ActionsHelper.Click(_byPickHighlighterColorGreen);

    public void ClickPickHighlighterColorRed() => ActionsHelper.Click(_byPickHighlighterColorRed);

    public void ClickPickHighlighterColorSelector() => ActionsHelper.Click(_byPickHighlighterColorSelector);

    public void ClickPickLineColorGreen() => ActionsHelper.Click(_byPickLineColorGreen);

    public void ClickPickLineColorRed() => ActionsHelper.Click(_byPickLineColorRed);

    public void ClickPickLineColorSelector() => ActionsHelper.Click(_byPickLineColorSelector);

    public void ClickPickPointColorBlue() => ActionsHelper.Click(_byPickPointColorBlue);

    public void ClickPickPointColorOrange() => ActionsHelper.Click(_byPickPointColorOrange);

    public void ClickPickPointColorSelector() => ActionsHelper.Click(_byPickPointColorSelector);

    public void ClickPointStyleDropdown() => ActionsHelper.Click(_byPointStyleDropdown, index: 1);

    public void ClickSelectAllCompanyStylesCheckBox() => ActionsHelper.Click(_bySelectAllCompanyStylesCheckBox, index: 0);

    public void ClickSettingsStyleTab() => ActionsHelper.Click(_bySettingsStyleTab, index: 5);

    public void ClickSpecificRecordIndustryDropdown(string industry) => ActionsHelper.ClickOnEqualText(_byIndustryComboBox, industry);

    public void ClickSpecificRecordLinePatternInDropdown(string linePattern) => ActionsHelper.ClickOnEqualText(_byLinePatternComboBox, linePattern);

    //public void ClickSpecificRecordStylePointStyleDropdown(string pointStyle) => ActionsHelper.ClickOnEqualText(_byPointStyleComboBox, pointStyle);

    public void ClickSpecificRecordStylePointStyleDropdown(string pointStyle)
    {
      ActionsHelper.ClickOnEqualText(_byPointStyleComboBox, pointStyle);
    }

    public bool IsCanvasCustomStyleVisible() => ActionsHelper.IsElementVisible(_byCanvasLCNStyle, 4000);

    public bool IsDuplicatedCustomStyleVisible() => ActionsHelper.IsElementVisible(_byDuplicatedCustomStyle, 2000);

    public bool IsLcnCustomStyleVisible() => ActionsHelper.IsElementVisible(_byCustomLCNStyle, 4000);

    public bool IsLcnEditStyleVisible() => ActionsHelper.IsElementVisible(_byEditLCNStyle, 4000);

    public void IsSettingsOverlayDisabledInvisible() => ActionsHelper.IsElementInvisible(_bySettingsOverlayDisabled);

    public bool IsStyleCreationDialogVisible() => ActionsHelper.IsElementVisible(_byStyleCreationDialog, 1000);

    public void MoveTransparencySlider(int transparencySliderValue)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(TransparencySlider, transparencySliderValue, 16).Click().Perform();
    }

    public string ReturnStyleHighlighterWidth(int index) => ActionsHelper.ReturnText(__byHighlighterWidth, index);

    public string ReturnTextFillColorValue() => ActionsHelper.ReturnAttributeValue(_byColorPicker, "value", 3);

    public string ReturnTextFirstRowInStylesList() => ActionsHelper.ReturnText(_byStylesListRow, index: 0);

    public string ReturnTextHighlighterColorValue() => ActionsHelper.ReturnAttributeValue(_byColorPicker, "value", 1);

    public string ReturnTextLineColorValue() => ActionsHelper.ReturnAttributeValue(_byColorPicker, "value", 0);

    public string ReturnTextLineStyle(int index) => ActionsHelper.ReturnAttributeValue(_byLinePattern, "value", 0);

    public string ReturnTextPointColorValue() => ActionsHelper.ReturnAttributeValue(_byColorPicker, "value", 2);

    public string ReturnTextPointSize(int index) => ActionsHelper.ReturnText(_byPointSizeText, index);

    public string ReturnTextPointStyle() => ActionsHelper.ReturnAttributeValue(_byPointStyleText, "value", 2);

    public string ReturnTextPointTextField() => ActionsHelper.ReturnAttributeValue(_byPointTextFieldCustomText, "value");

    public string ReturnTextStrokeWidth(int index) => ActionsHelper.ReturnText(_byStrokeWidthText, index);

    public string ReturnTextStyleName(int index) => ActionsHelper.ReturnText(_byStyleNameText, index);

    public void SendKeysHighlighterWidth(string highlighterWidth)
    {
      ActionsHelper.Clear(_byHighlighterWidth);
      ActionsHelper.SendKeys(_byHighlighterWidth, highlighterWidth);
    }

    public void SendKeysPointSizeField(string pointSize)
    {
      ActionsHelper.Clear(_byPointSizeField);
      ActionsHelper.SendKeys(_byPointSizeField, pointSize);
    }

    public void SendKeysPointTextField(string pointText) => ActionsHelper.SendKeys(_byPointTextField, pointText);

    public void SendKeysStrokeWidthField(string strokeWidth)
    {
      ActionsHelper.Clear(_byStrokeWidthField);
      ActionsHelper.SendKeys(_byStrokeWidthField, strokeWidth);
    }

    public void SendKeysStyleNameField(string styleNameField) => ActionsHelper.SendKeys(_byStyleNameField, styleNameField);

    public void SendKeysStylesListSearchField(string styleName) => ActionsHelper.SendKeys(_byStylesListSearchField, styleName);

    public void WaitUntilCanvasStyleElementRemoved() => WaitHelper.WaitUntilElementIsInvisible(_byCanvasLCNStyle);

    public void WaitUntilCustomStyleElementRemoved() => WaitHelper.WaitUntilElementIsInvisible(_byCustomLCNStyle);

    public void WaitUntilDuplicateStyleElementRemoved() => WaitHelper.WaitUntilElementIsInvisible(_byDuplicatedCustomStyle);

    #endregion Methods
  }
}
