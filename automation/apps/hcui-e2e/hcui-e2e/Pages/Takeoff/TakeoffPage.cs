using MEP.automation.core;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.Takeoff
{
  public class TakeoffPage : BasePageModel
  {
    public TakeoffPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    #region By elements

 
    #endregion By elements

    #region // Methods
    public void WaitForURLToContainEstimateTakeoff()
    {
      WaitHelper.WaitUntilUrlContains("/estimate-takeoff");
    }
   
    #endregion // Methods
  }
}
