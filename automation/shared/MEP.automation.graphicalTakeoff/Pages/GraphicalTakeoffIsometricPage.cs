using MEP.automation.core.Helpers;
using MEP.automation.core;
using OpenQA.Selenium.Interactions;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class GraphicalTakeoffIsometricPage : BasePageModel
  {
    private readonly Actions _actions;
    private readonly WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public GraphicalTakeoffIsometricPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _actions = new Actions(_webDriverManager.WebDriver);
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    #region By Locators

    private By _byIsometricLengthInputDialog = By.CssSelector("[class=\"dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable\"]");
    private By _byIsometricQuantityField = By.CssSelector("[placeholder='Enter Quantity']");
    private By _byIsometricSaveLengthButton = By.CssSelector("[class=\"btn btn-primary\"]");
    private By _byPreviousRunQuantityText = By.CssSelector("label:nth-of-type(2)");

    #endregion By Locators

    #region Methods

    public void ClickSaveIsometricLengthButton() => ActionsHelper.Click(_byIsometricSaveLengthButton);

    public string ReturnTextPreviousRunQuantityText() => ActionsHelper.ReturnText(_byPreviousRunQuantityText);

    public void SendKeysIsometricQuantityField(string isometricLength) => ActionsHelper.SendKeys(_byIsometricQuantityField, isometricLength);

    public void WaitForInvisibilityOfIsometricLengthInputDialog() => ActionsHelper.IsElementInvisible(_byIsometricLengthInputDialog);

    public void WaitForVisibilityOfIsometricLengthInputDialog() => ActionsHelper.IsElementVisible(_byIsometricLengthInputDialog);

    #endregion Methods
  }
}
