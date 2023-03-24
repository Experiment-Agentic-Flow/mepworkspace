using OpenQA.Selenium;

namespace MEP.automation.core.Pages
{
  public class Spinners : BasePageModel
  {
    public Spinners(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Elements

    private By _byBigBlueSpinner = By.CssSelector("[style=\"height: 96px; width: 96px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byBigOrangerSpinner = By.CssSelector("[style=\"max-height: 96px; max-width: 96px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byTinyBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byWhiteBlueSpinner = By.ClassName("dx-loadpanel-content-wrapper");

    #endregion

    #region Methods

    public void WaitForBigBlueSpinnerSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigBlueSpinner);
    public void WaitForBigBlueSpinnerSpinnerToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byBigBlueSpinner);
    public void WaitForBigOrangerSpinnerSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigOrangerSpinner);
    public void WaitForTinyBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byTinyBlueSpinner);
    public void WaitForWhiteBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byWhiteBlueSpinner);

    #endregion

  }
}
