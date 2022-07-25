using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class GraphicalTakeoffAutoCountPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public GraphicalTakeoffAutoCountPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    // By Elements
    private By _newSearchAutoCountButton = By.Id("newSearchButton");
    private By _createSearchNameAutoCount = By.Id("createSearchNameInput");
    private By _confidenceSlider = By.Id("createSearchConfidence");
    private By _rotationOptions = By.Id("createSearchRotationSelect");
    private By _itemToSelectInRotationOptionDropdown = By.ClassName("ng-option-label");

    // IWebElement elements
    private IWebElement newSearchAutoCountButton => WebDriver.FindElement(_newSearchAutoCountButton);
    private IWebElement createSearchNameAutoCount => WebDriver.FindElement(_createSearchNameAutoCount);
    private IWebElement confidenceSlider => WebDriver.FindElement(_confidenceSlider);
    private IWebElement rotationOptions => WebDriver.FindElement(_rotationOptions);
    private IWebElement itemToSelectInRotationOptionDropdown => WebDriver.FindElement(_itemToSelectInRotationOptionDropdown);

    // Methods
    public void ClickNewSearchAutoCountButton() => ActionsHelper.Click(newSearchAutoCountButton);
    public void SendKeysCreateSearchNameFieldAutoCount(string searchNameAutoCount) => ActionsHelper.SendKeys(createSearchNameAutoCount, searchNameAutoCount);
    public void ClickRotationOptionAutoCountModal() => ActionsHelper.Click(rotationOptions);
    public void ClickItemToSelectInRotationOptionDropdown(string rotationOptionToSelect) => ActionsHelper.SendKeys(itemToSelectInRotationOptionDropdown, rotationOptionToSelect);
    public void SlideConfidencePercent(int confidenceSliderValue)
    {
      // values for slider confidence percent
      // || 10% : 29  || 20% : 62  || 30% : 95  || 40% : 128 || 50% : 160  ||
      // || 60% : 195 || 70% : 228 || 80% : 260 || 90% : 293 || 100% : 326 ||

      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(confidenceSlider, 0,0).ClickAndHold()
        .MoveToElement(confidenceSlider, confidenceSliderValue, 0).Perform();
    }
  }
}
