using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class CanvasStylePage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public CanvasStylePage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byAnnotationPropertiesColorPicker = By.CssSelector("[class=\"colorPicker color-picker-box\"]");
    private By _byPointStyleOptions = By.CssSelector("[class=\"point-style-item-label\"");
    private By _byPointStyleSelectBox = By.Id("pointStylesSelectBox");
    private By _byPointTextField = By.CssSelector("[formcontrolname='pointText']");
    private By _byPresetColorPalette = By.ClassName("preset-color");
    private By _byStyleComboBox = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byStyleDropdown = By.CssSelector("#annotationPropertiesSlider #style-selector");

    #endregion By Locators

    #region Methods

    public void ClickAnnotationPropertiesStyleDropdown() => ActionsHelper.Click(_byStyleDropdown);

    public void ClickColorGreen() => ActionsHelper.Click(_byPresetColorPalette, index: 74);

    public void ClickColorPink() => ActionsHelper.Click(_byPresetColorPalette, index: 19);

    public void ClickColorPurple() => ActionsHelper.Click(_byPresetColorPalette, index: 38);

    public void ClickColorYellow() => ActionsHelper.Click(_byPresetColorPalette, index: 53);

    public void ClickFillColorPicker() => ActionsHelper.Click(_byAnnotationPropertiesColorPicker, index: 0);

    public void ClickOutlineColorPicker() => ActionsHelper.Click(_byAnnotationPropertiesColorPicker, index: 1);

    public void ClickPointStyleSelectBox() => ActionsHelper.Click(_byPointStyleSelectBox);

    public void ClickPointTextBackgroundColorPicker() => ActionsHelper.Click(_byAnnotationPropertiesColorPicker, index: 3);

    public void ClickPointTextColorPicker() => ActionsHelper.Click(_byAnnotationPropertiesColorPicker, index: 2);

    public void ClickPointTextField() => ActionsHelper.Click(_byPointTextField);

    public void ClickSpecificRecordPointStyleSelectBox(string pointName) => ActionsHelper.ClickOnEqualText(_byPointStyleOptions, pointName);

    public void ClickSpecificRecordStyleComboBox(string styleName) => ActionsHelper.ClickOnEqualText(_byStyleComboBox, styleName);

    public void SendKeysToPointTextField(string text) => ActionsHelper.SendKeys(_byPointTextField, text);

    #endregion Methods
  }
}
