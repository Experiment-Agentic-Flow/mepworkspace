using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;


namespace MEP.automation.graphicalTakeoff.Pages
{
  public class GraphicalTakeoffAnnotationSidePanel : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public GraphicalTakeoffAnnotationSidePanel(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }
    // By Elements
    private By _styleDropdown = By.Id("style-selector");
    private By _styleDropdown2 = By.CssSelector("[_nghost-ldi-c528][_ngcontent-ldi-c529] div > div span:nth-of-type(2)");
    private By _layerDropdown = By.Id("layer-selector");
    private By _annotationType = By.ClassName("annotation-type");
    private By _userName = By.ClassName("annotation-type");
    private By _areaQuantity = By.CssSelector("#annotation-content div:nth-of-type(1) > .annotation-detail-value");
    private By _perimeterQuantity = By.CssSelector("#annotation-content > [_ngcontent-ldi-c530] > div:nth-of-type(2) > .annotation-detail-value");


    // IWebElement elements
    private IWebElement styleDropdown => WebDriver.FindElement(_styleDropdown);
    private IWebElement styleDropdown2 => WebDriver.FindElement(_styleDropdown2);
    private IWebElement layerDropdown => WebDriver.FindElement(_layerDropdown);
    private IWebElement annotationType => WebDriver.FindElement(_annotationType);
    private IWebElement userName => WebDriver.FindElement(_userName);
    private IWebElement areaQuantity => WebDriver.FindElement(_areaQuantity);
    private IWebElement perimeterQuantity => WebDriver.FindElement(_perimeterQuantity);

    //Methods
    public string ReturnTextStyleDropdown() => ActionsHelper.ReturnText(styleDropdown, _styleDropdown);
    public string ReturnTextStyleDropdown2() => ActionsHelper.ReturnText(styleDropdown2, _styleDropdown2);
    public string ReturnTextLayerDropdown() => ActionsHelper.ReturnText(layerDropdown, _layerDropdown);
    public string ReturnTextAnnotationType() => ActionsHelper.ReturnText(annotationType, _annotationType);
    public string ReturnTextUserName() => ActionsHelper.ReturnText(userName, _userName);
    public string ReturnTextAreaQuantity() => ActionsHelper.ReturnText(areaQuantity, _areaQuantity);
    public string ReturnTextPerimeterQuantity() => ActionsHelper.ReturnText(perimeterQuantity, _perimeterQuantity);
  }
}
