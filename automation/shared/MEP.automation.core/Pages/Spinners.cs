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

    private By _byAiDetectionSpinner = By.CssSelector(".ai-detection-cell-container[data-test-row='0'] > .ai-detection-cell-spinner");
    private By _byBigBlueSpinner = By.CssSelector("[style=\"height: 96px; width: 96px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byMepBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 35%; transform: translate(-35%, -50%); display: block;\"]");
    private By _byMepMiniBlueSpinner = By.CssSelector("[style=\"height: 24px; width: 24px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byMiniBlueSpinner = By.CssSelector("[style=\"height: 24px; width: 24px; top: 50%; left: 35%; transform: translate(-35%, -50%); display: block;\"]");
    private By _bySpinnerBackground = By.CssSelector(".mep-spinner-background[style='display: block;']");
    private By _byTinyBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byWhiteBlueSpinner = By.ClassName("dx-loadpanel-content-wrapper");

    #endregion By Elements

    #region Methods

    public void WaitForAiDetectionSpinnerToBeInvisible(double maxWaitMs = Times.MINUTE) => WaitHelper.WaitUntilElementIsInvisible(_byAiDetectionSpinner, maxWaitMs);

    public void WaitForBackgroundSpinnerToBeInvisible(double maxWaitMs = Times.MINUTE) => WaitHelper.WaitUntilElementIsInvisible(_bySpinnerBackground, maxWaitMs);

    public void WaitForBackgroundSpinnerToBeVisible(double maxWaitMs = Times.MINUTE) => WaitHelper.WaitUntilElementIsVisible(_bySpinnerBackground, maxWaitMs);

    public void WaitForBigBlueSpinnerToBeInvisible(double maxWaitMs = Times.MINUTE) => WaitHelper.WaitUntilElementIsInvisible(_byBigBlueSpinner, maxWaitMs);

    public void WaitForBigBlueSpinnerToBeVisible(double maxWaitMs = Times.ONE_SECOND)
    {
      try
      {
        WaitHelper.WaitUntilElementIsVisible(_byBigBlueSpinner, maxWaitMs);
      }
      catch (System.Exception)
      {
        // do nothing because it does not matter it cannot find the big blue spinner
        // only that it waits just in case it does appear
      }
    }

    public void WaitForMiniBlueSpinnerToBeInvisible(double maxWaitMs = Times.MINUTE) => WaitHelper.WaitUntilElementIsInvisible(_byMiniBlueSpinner, maxWaitMs);
    public void WaitForMiniBlueSpinnerToBeVisible(double maxWaitMs = Times.MINUTE) => WaitHelper.WaitUntilElementIsVisible(_byMiniBlueSpinner, maxWaitMs);
    public void WaitForTinyBlueSpinnerToBeInvisible(double maxWaitMs = Times.MINUTE) => WaitHelper.WaitUntilElementIsInvisible(_byTinyBlueSpinner, maxWaitMs);

    public void WaitForTinyBlueSpinnerToBeVisible(double maxWaitMs = Times.TEN_SECONDS)
    {
      try
      {
        WaitHelper.WaitUntilElementIsVisible(_byTinyBlueSpinner, maxWaitMs);
      }
      catch (System.Exception)
      {
        // do nothing because it does not matter it cannot find the tiny blue spinner
        // only that it waits just in case it does appear
      }
    }

    public void WaitForWhiteBlueSpinnerToBeInvisible(double maxWaitMs = Times.MINUTE) => WaitHelper.WaitUntilElementIsInvisible(_byWhiteBlueSpinner, maxWaitMs);

    public void WaitForWhiteBlueSpinnerToBeVisible(double maxWaitMs = Times.TEN_SECONDS)
    {
      try
      {
        WaitHelper.WaitUntilElementIsVisible(_byWhiteBlueSpinner, maxWaitMs);
      }
      catch (System.Exception)
      {
        // do nothing because it does not matter it cannot find the white blue spinner
        // only that it waits just in case it does appear
      }
    }

    public void WaitForMepBlueSpinnerToBeInvisible(double maxWaitMs = Times.MINUTE) => WaitHelper.WaitUntilElementIsInvisible(_byMepBlueSpinner, maxWaitMs);

    public void WaitForMepMiniBlueSpinnerToBeInvisible(double maxWaitMs = Times.MINUTE) => WaitHelper.WaitUntilElementIsInvisible(_byMepMiniBlueSpinner, maxWaitMs);

    #endregion Methods
  }
}
