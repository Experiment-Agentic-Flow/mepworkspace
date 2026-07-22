using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class GraphicalTakeoffAnnotationSidePanelPage : BasePageModel
  {
    private readonly Actions _actions;
    private WebDriverManager _webDriverManager;

    public GraphicalTakeoffAnnotationSidePanelPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _actions = new Actions(_webDriverManager.WebDriver);
    }

    #region By Locators

    private By _annotationPropertiesSidePanel = By.CssSelector("[class=\"cdk-drag-handle modus-icons drag-indicator\"]");
    private By _byAdderValueField = By.CssSelector("#editAdderElevation");
    private By _byAnnotationAdderValues = By.XPath("//div[@data-test-id='annotation-details-properties-section']//label[normalize-space()='Adders:']/following-sibling::ul/li");
    private By _byAnnotationContent = By.Id("annotation-content");
    private By _byAnnotationDescriptionField = By.Id("description-input");
    private By _byAnnotationDetailsSidePanel = By.Id("rightCanvasPanelContent");
    private By _byAnnotationDetailsToolbarButton = By.CssSelector("[data-test-id='annotationDetails']");
    private By _byAnnotationFlyout = By.Id("annotation-flyout");
    private By _byAnnotationPropertiesColorPicker = By.CssSelector("[class=\"colorPicker color-picker-box\"]");
    //private By _byAnnotationStateBadge = By.XPath("//span[contains(@class, 'annotation-badge')]");
    private By _byAnnotationStateBadge = By.CssSelector(".annotation-type .annotation-badge");
    private By _byAnnotationType = By.CssSelector(".annotation-type > span:first-child");
    private By _byAreaPerimeterQuantity = By.ClassName("annotation-detail-value");
    private By _byCanvasCreateJobStyleDialog = By.Id("create-style-title-popup-id");
    private By _byColorPicker = By.CssSelector("[class=\"colorPicker color-picker-box\"]");
    private By _byDuplicateStyleNameWarning = By.Id("duplicate-name-error-message-id");
    private By _byFillColor = By.XPath("//div[contains(@class,'colors-container')]//div[contains(@class,'pick-color') and contains(.,'Fill')]//input");
    private By _byIncludeInCheckBox = By.CssSelector(".include-in-checkbox");
    private By _byJobStyleNameField = By.CssSelector("#create-style-input-popup-id");
    private By _byLayerDropdown = By.CssSelector("#rightCanvasPanelContent #layer-selector");
    private By _byLayerDropdownValue = By.XPath("//div[@id='layer-section']//span[@class='ng-value-label']");
    private By _byLengthWithoutAdders = By.CssSelector("[class=\"annotation-detail-value\"]");
    private By _byLineColor = By.XPath("//div[contains(@class,'colors-container')]//div[contains(@class,'pick-color') and contains(.,'Line')]//input");
    private By _byLinePatternComboBox = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _byLinePatternDropdown = By.CssSelector("[class=\"dx-dropdowneditor-icon\"]");
    private By _byLinePatternOption = By.CssSelector("[class=\"dx-item dx-list-item\"]");
    private By _byLineStyle = By.CssSelector("[formcontrolname='linePattern'] .dx-texteditor-input");
    private By _byMessageAnnotationNotSelected = By.CssSelector(".message");
    private By _byNoteFontDropdown = By.CssSelector("[formcontrolname=\"fontFamily\"]");
    private By _byNoteFontOptions = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _byNoteFontSizeDropdown = By.CssSelector("[formcontrolname=\"fontSize\"]");
    private By _byNoteFontSizeOptions = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _byNoteFontSizeValue = By.CssSelector("[class=\"dx-texteditor-input\"]");
    private By _byNoteFontStyleValue = By.CssSelector("[class=\"dx-texteditor-input\"]");
    private By _byNoteFontWeightDropdown = By.CssSelector("[formcontrolname=\"fontWeight\"]");
    private By _byNoteFontWeightOptions = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _byNoteTextField = By.Id("updateNoteTextInput");
    private By _byOutlineColor = By.XPath("//div[contains(@class,'colors-container')]//div[contains(@class,'pick-color') and contains(.,'Outline')]//input");
    private By _byPerimeterQuantity = By.CssSelector("#annotation-content div:nth-of-type(2) > .annotation-detail-value");
    private By _byPointSizeField = By.Id("point-size-input");
    private By _byPointStyleField = By.Id("pointStylesSelectBox");
    private By _byPointStyleOptions = By.CssSelector("[class=\"point-style-item-label\"");
    private By _byPointStyleSelectBox = By.Id("pointStylesSelectBox");
    private By _byPointTextBackgroundColor = By.XPath("//div[contains(@class,'colors-container')]//div[contains(@class,'pick-color') and contains(.,'Background')]//input");
    private By _byPointTextColor = By.XPath("//div[contains(@class,'colors-container')]//div[contains(@class,'pick-color') and contains(.,'Point Text')]//input");
    private By _byPointTextField = By.CssSelector("[formcontrolname='pointText']");
    private By _byPresetColorPalette = By.ClassName("preset-color");
    private By _bySaveAsNewStyleButton = By.Id("style-creation-annotation-side-pannel-button-id");
    private By _bySaveStyleChangesButton = By.Id("save-changes-button-id");
    private By _byScrollbar = By.CssSelector("[class=\"dx-scrollable-container\"]");
    private By _byStrokeWidth = By.CssSelector("[formcontrolname='strokeWidth']");
    private By _byStrokeWidthField = By.CssSelector("[formcontrolname='strokeWidth']");
    private By _byStyleComboBox = By.CssSelector(".ng-option .option-container span");
    private By _byStyleDropdown = By.CssSelector("[data-product-id='annotationDetailsStyleSelector'] .ng-value .option-container span");
    private By _byStyleDropdownValue = By.XPath("//div[@id='form-group']//span[@class='ng-value-label']");
    private By _byStyleFilter = By.CssSelector("[class=\"style-select-filter\"]");
    private By _byStyleFilterActivated = By.CssSelector("[placeholder=\"Filter styles\"]");
    private By _byStyleHeaderText = By.CssSelector("[data-test-id='annotation-details-style-section'] > header > div");
    private By _byTotalCount = By.CssSelector("#annotation-content > div:nth-of-type(4) > .annotation-detail-value");
    private By _byTotalDimensionLength = By.CssSelector("#annotation-content > div:nth-of-type(3) > .annotation-detail-value");
    private By _byTotalLength = By.CssSelector("#annotation-content .annotation-detail-value");
    private By _byTotalManualCount = By.XPath("//label[contains(text(), 'Total Count')]/following-sibling::span");
    private By _byTotalSegments = By.CssSelector("#annotation-content > div:nth-of-type(5) > .annotation-detail-value");
    private By _byTransparency = By.CssSelector("[data-test-id='annotationStyleTransparencyValue']");
    private By _byTransparencySlider = By.CssSelector("[formcontrolname=\"transparency\"]");
    private By _byUserName = By.CssSelector("#annotation-content > .annotation-details > .annotation-detail-value");
    private By _byWorkspaceNameField = By.Id("updateWorkspaceNameInput");
    private By _byWorkspaceScaleField = By.Id("updateWorkspaceScaleInput");
    private By _byCanvasCreateStylePopup = By.Id("create-style-input-popup-id");

    #endregion By Locators

    #region Click Methods

    public void ClickAnnotationDescriptionField() => ActionsHelper.Click(_byAnnotationDescriptionField);

    public void ClickAnnotationPropertiesStyleDropdown() => ActionsHelper.Click(_byStyleDropdown);

    public void ClickColorBlue() => ActionsHelper.Click(_byPresetColorPalette, index: 17);

    public void ClickColorGray() => ActionsHelper.Click(_byPresetColorPalette, index: 43);

    public void ClickColorGreen() => ActionsHelper.Click(_byPresetColorPalette, index: 74);

    public void ClickColorOrange() => ActionsHelper.Click(_byPresetColorPalette, index: 12);

    public void ClickColorPicker(int index) => ActionsHelper.Click(_byColorPicker, index: index);

    public void ClickColorPink() => ActionsHelper.Click(_byPresetColorPalette, index: 19);

    public void ClickColorPurple() => ActionsHelper.Click(_byPresetColorPalette, index: 38);

    public void ClickColorYellow() => ActionsHelper.Click(_byPresetColorPalette, index: 53);

    public void ClickDimensionLineColorPicker() => ActionsHelper.Click(_byAnnotationPropertiesColorPicker, index: 0);

    public void ClickFillColorPicker() => ActionsHelper.Click(_byAnnotationPropertiesColorPicker, index: 0);

    public void ClickHighlighterColorPicker() => ActionsHelper.Click(_byAnnotationPropertiesColorPicker, index: 0);

    public void ClickIncludeInCheckBox() => ActionsHelper.Click(_byIncludeInCheckBox);

    public void ClickLengthLineColorPicker() => ActionsHelper.Click(_byAnnotationPropertiesColorPicker, index: 2);

    public void ClickLinePatternDropdown() => ActionsHelper.Click(_byLinePatternDropdown, 0);

    public void ClickNoteFontDropdown() => ActionsHelper.Click(_byNoteFontDropdown);

    public void ClickNoteFontSizeDropdown() => ActionsHelper.Click(_byNoteFontSizeDropdown);

    public void ClickNoteFontWeightDropdown() => ActionsHelper.Click(_byNoteFontWeightDropdown);

    public void ClickNoteFontWeightOption(string fontWeight) => ActionsHelper.ClickOnEqualText(_byNoteFontWeightOptions, fontWeight);

    public void ClickOutlineColorPicker() => ActionsHelper.Click(_byAnnotationPropertiesColorPicker, index: 1);

    public void ClickPointSizeField() => ActionsHelper.Click(_byPointSizeField);

    public void ClickPointStyleSelectBox() => ActionsHelper.Click(_byPointStyleSelectBox);

    public void ClickPointTextBackgroundColorPicker() => ActionsHelper.Click(_byAnnotationPropertiesColorPicker, index: 3);

    public void ClickPointTextColorPicker() => ActionsHelper.Click(_byAnnotationPropertiesColorPicker, index: 2);

    public void ClickPointTextField() => ActionsHelper.Click(_byPointTextField);

    public void ClickSaveAsNewStyleButton() => ActionsHelper.Click(_bySaveAsNewStyleButton);

    public void ClickSaveStyleChangesButton() => ActionsHelper.Click(_bySaveStyleChangesButton);

    public void ClickSpecificLinePatternInDropdown(string linePattern) => ActionsHelper.ClickOnEqualText(_byLinePatternComboBox, linePattern);

    public void ClickSpecificNoteFontInDropdown(string noteFont) => ActionsHelper.ClickOnEqualText(_byNoteFontOptions, noteFont);

    public void ClickSpecificNoteFontSizeOption(string fontSize) => ActionsHelper.ClickOnEqualText(_byNoteFontSizeOptions, fontSize);

    public void ClickSpecificRecordPointStyleSelectBox(string pointName) => ActionsHelper.ClickOnEqualText(_byPointStyleOptions, pointName);

    public void ClickSpecificRecordStyleComboBox(string styleName) => ActionsHelper.ClickOnEqualText(_byStyleComboBox, styleName);

    public void ClickStrokeWidthField() => ActionsHelper.Click(_byStrokeWidthField);

    public void ClickStyleFilter() => ActionsHelper.Click(_byStyleFilter);

    public void ClickStyleHeaderText() => ActionsHelper.Click(_byStyleHeaderText);

    #endregion Click Methods

    #region Click Methods

    public void ClickAnnotationDetailsToolbarButton() => ActionsHelper.Click(_byAnnotationDetailsToolbarButton);

    #endregion Click Methods

    #region IsVisible Methods

    public bool IsAnnotationDetailsSidePanelOpen() => ActionsHelper.IsElementVisible(_byAnnotationDetailsSidePanel, Times.FIVE_SECONDS);

    public void IsVisibleElevationSidePanelField() => ActionsHelper.IsElementVisible(_byAdderValueField);

    #endregion IsVisible Methods

    #region Move Methods

    public void MoveAnnotationPropertiesScrollbarDown(int[] coords) => ActionsHelper.MoveScrollbar(_byScrollbar, coords);

    public void MoveAnnotationPropertiesSidePanelDown()
    {
      ActionsHelper.Click(_annotationPropertiesSidePanel);
      ActionsHelper.PressDownArrowKey();
    }

    public void MoveHighlighterTransparencySlider(int transparencySliderValue)
    {
      ActionsHelper.ClickWithOffset(_byTransparencySlider, -151, 0);

      for (int i = 0; i < transparencySliderValue; i++)
      {
        _actions.SendKeys(Keys.Right);
      }
      _actions.Perform();
    }

    public void MoveSidePanelTransparencySlider(int transparencySliderValue)
    {
      ActionsHelper.ClickWithOffset(_byTransparencySlider, -153, 0);

      for (int i = 0; i < transparencySliderValue; i++)
      {
        _actions.SendKeys(Keys.Right);
      }
      _actions.Perform();
    }

    public void MoveToAnnotationPropertiesSidePanel() => ActionsHelper.MoveToElement(_annotationPropertiesSidePanel);

    #endregion Move Methods

    #region Return Methods

    public bool ReturnIsSelectedIncludeInCheckbox() => ActionsHelper.ReturnIsElementSelected(_byIncludeInCheckBox);

    public string ReturnTextAddersValues(int index) => ActionsHelper.ReturnText(_byAnnotationAdderValues, index);

    public string ReturnTextAdderValueField() => ActionsHelper.ReturnAttributeValue(_byAdderValueField, "value");

    public string ReturnTextAnnotationDescriptionField() => ActionsHelper.ReturnAttributeValue(_byAnnotationDescriptionField, "value");

    public string ReturnTextAnnotationState() => ActionsHelper.ReturnText(_byAnnotationStateBadge);

    public string ReturnTextAnnotationType() => ActionsHelper.ReturnText(_byAnnotationType);

    public string ReturnTextAreaQuantity() => ActionsHelper.ReturnText(_byAreaPerimeterQuantity, 1);

    public string ReturnTextDuplicateStyleNameWarning() => ActionsHelper.ReturnText(_byDuplicateStyleNameWarning);

    public string ReturnTextFillColorValue() => ActionsHelper.ReturnAttributeValue(_byFillColor, "value");

    public string ReturnTextLayerDropdown() => ActionsHelper.ReturnText(_byLayerDropdown);

    public string ReturnTextLayerDropdownValue() => ActionsHelper.ReturnText(_byLayerDropdownValue);

    public string ReturnTextLineColorValue() => ActionsHelper.ReturnAttributeValue(_byLineColor, "value");

    public string ReturnTextLineStyleValueField() => ActionsHelper.ReturnAttributeValue(_byLineStyle, "value");

    public string ReturnTextMessageAnnotationNotSelected() => ActionsHelper.ReturnText(_byMessageAnnotationNotSelected);

    public string ReturnTextNoteFontDropdown() => ActionsHelper.ReturnAttributeValue(_byNoteFontStyleValue, "value");

    public string ReturnTextNoteFontSizeDropdown() => ActionsHelper.ReturnAttributeValue(_byNoteFontSizeValue, "value", 1);

    public string ReturnTextNoteFontWeightDropdown() => ActionsHelper.ReturnAttributeValue(_byNoteFontSizeValue, "value", 2);

    public string ReturnTextNoteText() => ActionsHelper.ReturnAttributeValue(_byNoteTextField, "value");

    public string ReturnTextOutlineColorValue() => ActionsHelper.ReturnAttributeValue(_byOutlineColor, "value");

    public string ReturnTextPerimeterQuantity() => ActionsHelper.ReturnText(_byAreaPerimeterQuantity, 2);

    public string ReturnTextPointBackgroundColorValue() => ActionsHelper.ReturnAttributeValue(_byPointTextBackgroundColor, "value");

    public string ReturnTextPointSizeField() => ActionsHelper.ReturnAttributeValue(_byPointSizeField, "value");

    public string ReturnTextPointStyleField() => ActionsHelper.ReturnText(_byPointStyleField);

    public string ReturnTextPointTextColorValue() => ActionsHelper.ReturnAttributeValue(_byPointTextColor, "value");

    public string ReturnTextPointTextField() => ActionsHelper.ReturnAttributeValue(_byPointTextField, "value");

    public string ReturnTextStrokeWidthValueField() => ActionsHelper.ReturnAttributeValue(_byStrokeWidth, "value");

    public string ReturnTextStyleDropdown() => ActionsHelper.ReturnText(_byStyleDropdown);

    public string ReturnTextStyleDropdownValue() => ActionsHelper.ReturnText(_byStyleDropdownValue);

    public string ReturnTextTotalCount() => ActionsHelper.ReturnText(_byTotalCount);

    public string ReturnTextTotalDimensionLength() => ActionsHelper.ReturnText(_byTotalDimensionLength);

    public string ReturnTextTotalLength() => ActionsHelper.ReturnText(_byTotalLength, index: 3);

    public string ReturnTextTotalLengthWithoutAdders() => ActionsHelper.ReturnText(_byLengthWithoutAdders, 4);

    public string ReturnTextTotalManualCount() => ActionsHelper.ReturnText(_byTotalManualCount);

    public string ReturnTextTotalSegments() => ActionsHelper.ReturnText(_byTotalSegments);

    public string ReturnTextTransparency() => ActionsHelper.ReturnText(_byTransparency);

    public string ReturnTextUserName() => ActionsHelper.ReturnText(_byUserName);

    public string ReturnTextWorkspaceNameField() => ActionsHelper.ReturnAttributeValue(_byWorkspaceNameField, "value");

    public string ReturnTextWorkspaceScaleField() => ActionsHelper.ReturnText(_byWorkspaceScaleField);

    #endregion Return Methods

    #region SendKeys Methods

    public void ClearPointSizeField() => ActionsHelper.Clear(_byPointSizeField);

    public void ClearPointTextField() => ActionsHelper.Clear(_byPointTextField);

    public void ClearStrokeWidthField() => ActionsHelper.Clear(_byStrokeWidthField);

    public void SendKeysAnnotationDescriptionField(string description) => ActionsHelper.SendKeys(_byAnnotationDescriptionField, description);

    public void SendKeysJobStyleNameField(string styleName)
    {
      ActionsHelper.Clear(_byStyleFilterActivated);
      ActionsHelper.SendKeys(_byStyleFilterActivated, styleName);
    }

    public void SendKeysNoteTextField(string noteText)
    {
      ActionsHelper.Clear(_byNoteTextField);
      ActionsHelper.SendKeys(_byNoteTextField, noteText);
    }

    public void SendKeysPointSizeField(string pointSize)
    {
      ActionsHelper.SendKeys(_byPointSizeField, pointSize);
    }

    public void SendKeysStrokeWidthField(string strokeWidth)
    {
      ActionsHelper.SendKeys(_byStrokeWidthField, strokeWidth);
    }

    public void SendKeysStyleFilter(string styleName)
    {
      ActionsHelper.SendKeys(_byStyleFilterActivated, styleName);
    }

    public void SendKeysToPointTextField(string text) => ActionsHelper.SendKeys(_byPointTextField, text);

    public void SendKeysVerticalTakeoffValueField(string verticalValue)
    {
      ActionsHelper.Clear(_byAdderValueField);
      ActionsHelper.SendKeys(_byAdderValueField, verticalValue);
    }

    #endregion SendKeys Methods

    #region Wait Methods

    public void WaitElementLayerDropdownIsPresent(string layerText)
    {
      WaitHelper.WaitUntilTextIsPresentInElementLocated(_byLayerDropdownValue, layerText);
    }

    public void WaitElementStyleDropdownIsPresent(string styleText)
    {
      WaitHelper.WaitUntilTextIsPresentInElementLocated(_byStyleDropdown, styleText);
    }

    public void WaitForExpectedLayer(string layer) => WaitHelper.WaitUntilTextIsPresentInElementLocated(_byLayerDropdown, layer);

    public void WaitForExpectedPointSize(string pointStyle) => WaitHelper.WaitUntilTextToBePresentInElementValueIndex(_byPointSizeField, pointStyle);

    public void WaitForExpectedPointStyle(string pointStyle) => WaitHelper.WaitUntilTextIsPresentInElementLocated(_byPointStyleField, pointStyle);

    public void WaitForExpectedPointText(string pointText) => WaitHelper.WaitUntilTextToBePresentInElementValueIndex(_byPointTextField, pointText);

    public void WaitForExpectedStrokeWidth(string strokeWidth) => WaitHelper.WaitUntilTextToBePresentInElementValueIndex(_byStrokeWidth, strokeWidth);

    public void WaitForExpectedTransparency(string transparencyValue) => WaitHelper.WaitUntilTextIsPresentInElementLocated(_byTransparency, transparencyValue);

    // temporary code for investigate the problem of failed tests that use shortcut keys
    public void WaitForFlyoutText(string text) => WaitHelper.WaitUntilTextIsPresentInElementLocated(_byAnnotationFlyout, text);

    public void WaitForIncludeInCheckBoxToBeVisible() => ActionsHelper.IsElementVisible(_byIncludeInCheckBox);

    public void WaitForSelectedColor(string colorHex, int index) => WaitHelper.WaitUntilTextToBePresentInElementValueIndex(_byColorPicker, colorHex, index: index);

    /// <summary>
    /// e.g. if given a "totalLengthWithUom" such as "10.00 ft", waits until the text "Total Length: 10.00 ft" is
    /// present in the annotation side panel.
    /// </summary>
    public void WaitForTotalLengthText(string totalLengthWithUom) => WaitHelper.WaitUntilTextIsPresentInElementLocated(_byAnnotationContent, $"Total Length: {totalLengthWithUom}");

    public void WaitForVisibilityOfCanvasCreateJobStyleDialog() => WaitHelper.WaitUntilElementIsVisible(_byCanvasCreateJobStyleDialog);

    public void WaitUntilElementLayerDropdownIsVisible()
    {
      WaitHelper.WaitUntilElementIsVisible(_byLayerDropdown);
    }

    public void WaitUntilElementStyleDropdownIsVisible()
    {
      WaitHelper.WaitUntilElementIsVisible(_byStyleDropdown);
    }

    public void WaitUntilSidePanelIsClosed()
    {
      WaitHelper.WaitUntilElementIsInvisible(_byAnnotationDetailsSidePanel);
    }

    public void WaitUntilSidePanelIsOpen()
    {
      WaitHelper.WaitUntilElementIsVisible(_byAnnotationDetailsSidePanel);
    }

    public void WaitUntilLinkStateIsVisible()
    {
      WaitHelper.WaitUntilElementIsVisible(_byAnnotationStateBadge);
    }

    public void SendKeysCreateStyleFromCanvas(string name)
    {
      ActionsHelper.Clear(_byCanvasCreateStylePopup);
      ActionsHelper.SendKeys(_byCanvasCreateStylePopup, name);
    }

    public void WaitForExpectedElementTextByIndex(string elementText, int index) => WaitHelper.WaitUntilElementAtIndexWithEqualTextIsVisible(_byAreaPerimeterQuantity, elementText, index, Times.TWO_MINUTES);

    public void WaitForExpectedAreaText(string areaText) => WaitHelper.WaitUntilInnerTextToBePresentInElementIndex(_byAreaPerimeterQuantity, areaText, 10000, 1);

    public void WaitForExpectedPerimeterText(string perimeterText) => WaitHelper.WaitUntilInnerTextToBePresentInElementIndex(_byAreaPerimeterQuantity, perimeterText, 10000, 2);

    #endregion Wait Methods
  }
}
