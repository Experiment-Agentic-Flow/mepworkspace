using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.WBS;
using MEP.automation.core.Configuration;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Pages;

namespace hcui_e2e.Helpers.Takeoff.WBS
{
  public class EstimateWBSHelper
  {
    private WBSPage _wbsPage;
    private WaitHelper _waitHelper;
    private Spinners _spinner;
    private WebDriverManager _webDriverManager;

    public EstimateWBSHelper(WBSPage wbsPage,WaitHelper waitHelper,Spinners spinner,WebDriverManager webDriverManager)
    {
      _spinner = spinner;
      _wbsPage = wbsPage;
      _waitHelper= waitHelper;
      _webDriverManager= webDriverManager;
    }
    public void AddWBSTag(string tagName)
    {
      _wbsPage.ClickAreaCategory();
      if (!_wbsPage.IsWbsTagDisplayed(tagName))
      {
        _wbsPage.ClickCreateTagButton();
        _wbsPage.EnterTagName(tagName);
        _waitHelper.PowerNap("large");
      }
    }
    public void DeleteWBSTag(string tagName)
    {
      _wbsPage.ClickOnWBSTagName(tagName);
      _wbsPage.ClickDeleteTagIcon();
      _wbsPage.ClickYesDeleteTagButton();
      _waitHelper.PowerNap("large");
    }
    public void DeleteAllWbsTags()
    {
      _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/mycontent/companywbs");
      _wbsPage.ClickAreaCategory();
     
      var count = _wbsPage.ReturnCountOfWbsTags();

      for (int i = 0; i < count; i++)
      {
        _wbsPage.WaitUntilCreateTagButtonVisible();
        _wbsPage.WaitUntilTagNameVisible();
        _wbsPage.ClickWbsNameInGrid();
        _wbsPage.ClickDeleteTagIcon();
        _wbsPage.ClickYesDeleteTagButton();
        _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
        _wbsPage.IsDeleteWbsIconDisabled();
      }
    }
  }
}
