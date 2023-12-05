using MEP.automation.core.Helpers;
using MEP.automation.core;
using OpenQA.Selenium.Interactions;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class GraphicalTakeoffIsometricPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private readonly Actions _actions;
    private readonly WaitHelper _waitHelper;

    public GraphicalTakeoffIsometricPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _actions = new Actions(_webDriverManager.WebDriver);
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    #region By Locators
    private By _byIsometricLengthInputDialog = By.CssSelector("[class=\"dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable\"]");
    private By _byIsometricSaveLengthButton = By.CssSelector("[class=\"btn btn-primary\"]");
    private By _byIsometricQuantityField = By.CssSelector("[placeholder='Enter Quantity']");

    #endregion

    #region Methods

    public void SendKeysIsometricQuantityField(string isometricLength) => ActionsHelper.SendKeys(_byIsometricQuantityField, isometricLength);
    public void ClickSaveIsometricLengthButton() => ActionsHelper.Click(_byIsometricSaveLengthButton);
    public void WaitForVilibilityOfIsometricLengthInputDialog() => ActionsHelper.IsElementVisible(_byIsometricLengthInputDialog);

    #endregion
  }
}
