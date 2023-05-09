using MEP.automation.core.Values;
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
    private By _byContentSearchSpinner = By.CssSelector(".mep-spinner-background[_ngcontent-bjn-c412]");
    private By _byTinyBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byWhiteBlueSpinner = By.ClassName("dx-loadpanel-content-wrapper");

    #endregion By Elements

    #region Methods

    public void WaitForBigBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigBlueSpinner);

    public void WaitForBigBlueSpinnerToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byBigBlueSpinner);

    public void WaitForBigOrangerSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigOrangerSpinner);

    public void WaitForContentSearchSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byContentSearchSpinner);

    public void WaitUntilContentSearchSpinnerToBeVisible()
    {
      try
      {
        WaitHelper.WaitUntilElementIsVisible(_byContentSearchSpinner, Times.TEN_SECONDS);
      }
      catch (System.Exception)
      {
        // do nothing because it does not matter it cannot find the content search spinner
        // only that it waits just in case it does appear
      }
    }

    public void WaitForTinyBlueSpinnerToBeVisible()
    {
      try
      {
        WaitHelper.WaitUntilElementIsVisible(_byTinyBlueSpinner, Times.TEN_SECONDS);
      }
      catch (System.Exception)
      {
        // do nothing because it does not matter it cannot find the tiny blue spinner
        // only that it waits just in case it does appear
      }
    }

    public void WaitForTinyBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byTinyBlueSpinner);

    public void WaitForWhiteBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byWhiteBlueSpinner);

    public void WaitForWhiteBlueSpinnerToBeVisible()
    {
      try
      {
        WaitHelper.WaitUntilElementIsVisible(_byWhiteBlueSpinner, Times.TEN_SECONDS);
      }
      catch (System.Exception)
      {
        // do nothing because it does not matter it cannot find the white blue spinner
        // only that it waits just in case it does appear
      }
    }

    #endregion Methods
  }
}
