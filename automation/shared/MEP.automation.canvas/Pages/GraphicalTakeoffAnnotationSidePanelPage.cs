using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class GraphicalTakeoffAnnotationSidePanelPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public GraphicalTakeoffAnnotationSidePanelPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    // By Elements
    private By _styleDropdown = By.CssSelector("#style-selector > div > div > div.ng-value > span.ng-value-label");
    private By _layerDropdown = By.Id("layer-selector");
    private By _annotationType = By.ClassName("annotation-type");
    private By _userName = By.CssSelector("#annotation-content > div.annotation-details > span");
    private By _areaQuantity = By.CssSelector("#annotation-content > div:nth-child(3) > div:nth-child(1) > span");
    private By _perimeterQuantity = By.CssSelector("#annotation-content > div:nth-child(3) > div:nth-child(2) > span");

    // IWebElement elements
    private IWebElement styleDropdown => WebDriver.FindElement(_styleDropdown);
    private IWebElement layerDropdown => WebDriver.FindElement(_layerDropdown);
    private IWebElement annotationType => WebDriver.FindElement(_annotationType);
    private IWebElement userName => WebDriver.FindElement(_userName);
    private IWebElement areaQuantity => WebDriver.FindElement(_areaQuantity);
    private IWebElement perimeterQuantity => WebDriver.FindElement(_perimeterQuantity);

    // Methods
    public string ReturnTextStyleDropdown() => ActionsHelper.ReturnText(styleDropdown, _styleDropdown);
    public string ReturnTextLayerDropdown() => ActionsHelper.ReturnText(layerDropdown, _layerDropdown);
    public string ReturnTextAnnotationType() => ActionsHelper.ReturnText(annotationType, _annotationType);
    public string ReturnTextUserName() => ActionsHelper.ReturnText(userName, _userName);
    public string ReturnTextAreaQuantity() => ActionsHelper.ReturnText(areaQuantity, _areaQuantity);
    public string ReturnTextPerimeterQuantity() => ActionsHelper.ReturnText(perimeterQuantity, _perimeterQuantity);
  }
}
