using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace MEP.automation.core.Pages;

public class Toast : BasePageModel
{
  public Toast(WebDriverManager webDriverManager) : base(webDriverManager)
  {
  }

  #region By Elements

  private By _byToastSuccess = By.CssSelector(".dx-toast-success");

  #endregion By Elements

  #region Methods

  public void WaitForToastSuccessToBeInvisible(double maxWaitMs = Times.MINUTE) => WaitHelper.WaitUntilElementIsInvisible(_byToastSuccess, maxWaitMs);

  public void WaitForToastSuccessToBeVisible(double maxWaitMs = Times.TEN_SECONDS)
  {
    try
    {
      WaitHelper.WaitUntilElementIsVisible(_byToastSuccess, maxWaitMs);
    }
    catch (System.Exception)
    {
      // do nothing because it does not matter it cannot find the toast success
      // only that it waits just in case it does appear
    }
  }

  public void WaitLongerForToastSuccessToBeVisible(double maxWaitMs = Times.MINUTE)
  {
    try
    {
      WaitHelper.WaitUntilElementIsVisible(_byToastSuccess, maxWaitMs);
    }
    catch (System.Exception)
    {
      // do nothing because it does not matter it cannot find the toast success
      // only that it waits just in case it does appear
    }
  }

  #endregion Methods
}
