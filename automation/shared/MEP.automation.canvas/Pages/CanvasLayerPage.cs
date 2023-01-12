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

    // By Elements
    private By _byAddNewLayerButton = By.Id("addButton");
    private By _byCloseLayerSliderButton = By.CssSelector("#manageLayerSlider .header .ticons");
    private By _byCreateLayerButton = By.CssSelector(".btn-primary");
    private By _byDefaultStyleDropdown = By.CssSelector("[aria-label=\"Select\"]");
    private By _byDefaultStyleComboBox = By.CssSelector("[class=\"dx-item dx-list-item\"]");
    private By _byLayerDropdown = By.CssSelector("[class=\"ng-arrow-wrapper\"]");
    private By _byLayerComboBox = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byManageLayers = By.CssSelector("#manage-layers");
    private By _byNewLayerNameField = By.CssSelector("[formcontrolname='name']");

    // IWebElement elements
    private IWebElement AddNewLayerButton => WebDriver.FindElement(_byAddNewLayerButton);
    private IWebElement CreateLayerButton => WebDriver.FindElement(_byCreateLayerButton);
    private IWebElement CloseLayerSliderButton => WebDriver.FindElement(_byCloseLayerSliderButton);
    private IWebElement DefaultStyleDropdown => WebDriver.FindElement(_byDefaultStyleDropdown);
    private IWebElement ManageLayers => WebDriver.FindElement(_byManageLayers);
    private IWebElement NewLayerNameField => WebDriver.FindElement(_byNewLayerNameField);

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> DefaultStyleComboBox => WebDriver.FindElements(_byDefaultStyleComboBox);
    private IReadOnlyCollection<IWebElement> LayerComboBox => WebDriver.FindElements(_byLayerComboBox);
    private IReadOnlyCollection<IWebElement> LayerDropdown => WebDriver.FindElements(_byLayerDropdown);

    // Methods
    public void ClickAddNewLayerButton() => ActionsHelper.MoveToElementAtOffsetClick(AddNewLayerButton, _byAddNewLayerButton, 5, 5);
    public void ClickAnnotationPropertiesLayerDropdown() => ActionsHelper.Click(LayerDropdown.ElementAt(6));
    public void ClickCreateLayerButton() => ActionsHelper.Click(CreateLayerButton);
    public void ClickCloseLayerSliderButton() => ActionsHelper.Click(CloseLayerSliderButton);
    public void ClickDefaultStyleDropdown() => ActionsHelper.Click(DefaultStyleDropdown);
    public void ClickSpecificRecordDefaultStyleDropdown(string defaultStyle) => ActionsHelper.ClickSpecificRecord(DefaultStyleComboBox, defaultStyle);
    public void ClickSpecificRecordLayerComboBox(string layerName) => ActionsHelper.ClickSpecificRecord(LayerComboBox, layerName);
    public void ClickLayerDropdown() => ActionsHelper.Click(LayerDropdown.ElementAt(2));
    public void ClickManageLayers() => ActionsHelper.Click(ManageLayers);
    public void SendKeysNewLayerNameField(string newLayerNameField) => ActionsHelper.SendKeys(NewLayerNameField, newLayerNameField);
  }
}
