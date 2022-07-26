using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System.Collections.Generic;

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
    private By _customRotationEndSlide = By.CssSelector("div[aria-label='Till']");
    private By _customRotationStartSlide = By.CssSelector(".dx-rangeslider");
    private By _intervalSlider = By.Id("createSearchCustomRotationInterval");

    // IWebElement elements
    private IWebElement newSearchAutoCountButton => WebDriver.FindElement(_newSearchAutoCountButton);
    private IWebElement createSearchNameAutoCount => WebDriver.FindElement(_createSearchNameAutoCount);
    private IWebElement confidenceSlider => WebDriver.FindElement(_confidenceSlider);
    private IWebElement rotationOptions => WebDriver.FindElement(_rotationOptions);
    private IWebElement itemToSelectInRotationOptionDropdown => WebDriver.FindElement(_itemToSelectInRotationOptionDropdown);
    private IWebElement customRotationEndSlide => WebDriver.FindElement(_customRotationEndSlide);
    private IWebElement customRotationStartSlide => WebDriver.FindElement(_customRotationStartSlide);
    private IWebElement intervalSlider => WebDriver.FindElement(_intervalSlider);

    // Methods
    public void ClickNewSearchAutoCountButton() => ActionsHelper.Click(newSearchAutoCountButton);
    public void SendKeysCreateSearchNameFieldAutoCount(string searchNameAutoCount) => ActionsHelper.SendKeys(createSearchNameAutoCount, searchNameAutoCount);
    public void ClickRotationOptionAutoCountModal() => ActionsHelper.Click(rotationOptions);
    public void SelectItemFromRotationOptionDropdown(string rotationOptionToSelect) => ActionsHelper.ClickOnMatchingText(itemToSelectInRotationOptionDropdown, rotationOptionToSelect, elementNames: new List<IWebElement>());
    public void SliderConfidencePercent(int confidenceSliderValue)
    {
      // values for slider confidence percent
      // || 10% : 29  || 20% : 62  || 30% : 95  || 40% : 128 || 50% : 160  ||
      // || 60% : 195 || 70% : 228 || 80% : 260 || 90% : 293 || 100% : 326 ||

      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(confidenceSlider, 0,0).ClickAndHold()
        .MoveToElement(confidenceSlider, confidenceSliderValue, 0).Perform();
    }
    public void CustomRotationStartDegreesSlide(int customRotationStartValue)
    {
      //default position for start slider handle is set at 0 degrees (value = 0) 
      // || 7.5° : ## || 15° : ##  || 30° : ##  || 45° : 48 || 90° : ##  || 180° : ## || 270° : ## ||

      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(customRotationStartSlide, 0, 0).ClickAndHold()
        .MoveToElement(customRotationStartSlide, customRotationStartValue, 0).Perform();
    }
    public void CustomRotationEndDegreesSlide(int customRotationEndValue)
    {
      // default position for end slider handle is set at 90 degrees (value = 79)
      // || 7.5° : ## || 15° : ##  || 30° : ##  || 45° : 48 || 90° : ##  || 180° : ## || 270° : ## || 360° : 326 ||

      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(customRotationEndSlide, 79, 0).ClickAndHold()
        .MoveToElement(customRotationEndSlide, customRotationEndValue, 0).Perform();
    }
    public void IntervalDegreesSlide(int intervalSliderValue)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(intervalSlider, 0, 0).ClickAndHold()
        .MoveToElement(intervalSlider, intervalSliderValue, 0).Perform();
    }
  }
}
