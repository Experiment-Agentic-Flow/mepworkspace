using MEP.automation.core;

namespace hcui_e2e.Pages.Takeoff
{
  public class TakeoffPage : BasePageModel
  {
    public TakeoffPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    public void WaitForURLToContainEstimateTakeoff()
    {
      WaitHelper.WaitUntilUrlContains("/estimate-takeoff");
    }
  }
}
