using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class CanvasDrawingDropdownPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public CanvasDrawingDropdownPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    { _webDriverManager = WebDriverManager; }

    #region By Locators

    private By _byActiveDrawingName = By.CssSelector("div[class=\"dropdown-btn\"] div");
    private By _byCanvasDrawingDropdown = By.CssSelector("div[class=\"dropdown-btn\"]");
    private By _byExpandedCanvasScaleDropdown = By.CssSelector("[class=\"ng-dropdown-panel ng-select-bottom\"]");
    private By _byExpandedListDrawingName = By.ClassName("drawing-option-name");
    private By _bySecondaryDrawingWindowDropdownButton = By.Id("detachedWindow0");

    #endregion By Locators

    #region Methods

    public void ClickCanvasDrawingByIndex(int index) => ActionsHelper.Click(_byExpandedListDrawingName, index: index);

    public void ClickDrawingDropdown() => ActionsHelper.Click(_byCanvasDrawingDropdown);

    public void ClickDrawingDropdownSecondaryDrawingWindowButton() => ActionsHelper.Click(_bySecondaryDrawingWindowDropdownButton);

    public string GetTextActiveDrawingName() => ActionsHelper.ReturnText(_byActiveDrawingName, index: 0);

    public string ReturnTextDropdownDrawingList(int index) => ActionsHelper.ReturnText(_byExpandedListDrawingName, index: index);

    public int ReturnCountOfAllDropdownDrawingList() => ActionsHelper.ReturnCount(_byExpandedListDrawingName);

    public string[] ReturnTextOfAllDropdownDrawingList()
    {
      var count = ReturnCountOfAllDropdownDrawingList();
      string[] drawingsNames = new string[count];

      for (var i = 0; i < count; i++)
      {
        drawingsNames[i] = ReturnTextDropdownDrawingList(i).ToString();
      }
      return drawingsNames;
    }

    public void WaitForInvisibilityOfExpandedCanvasScaleDropdown() => ActionsHelper.IsElementInvisible(_byExpandedCanvasScaleDropdown);

    #endregion Methods
  }
}
