using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.WBS;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using Xunit;

namespace hcui_e2e.Helpers.Takeoff.WBS
{
  public class EstimateWBSHelper
  {
    private WBSPage _wbsPage;
    private WaitHelper _waitHelper;
    private Spinners _spinner;
    private WebDriverManager _webDriverManager;
    private NavigationMenuPage _navigationMenuPage;
    public EstimateWBSHelper(WBSPage wbsPage,WaitHelper waitHelper,Spinners spinner,WebDriverManager webDriverManager, NavigationMenuPage navigationMenuPage)
    {
      _spinner = spinner;
      _wbsPage = wbsPage;
      _waitHelper= waitHelper;
      _webDriverManager= webDriverManager;
      _navigationMenuPage= navigationMenuPage;
    }
    public void AddWBSTag(string tagName,int categoryIndex)
    {
      if(categoryIndex==0){
        _wbsPage.ClickAreaCategory();
        _wbsPage.WaitUntilCreateTagButtonVisible();
      }
      else if (categoryIndex == 1){
        _wbsPage.ClickPhaseCategory();
      }
      else if (categoryIndex == 2){
        _wbsPage.ClickSystemCategory();
      }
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
    public void NavigateToCategory(int categoryIndex)
    {
      if (categoryIndex == 0)
      {
        _wbsPage.ClickAreaCategory();
      }
      else if (categoryIndex == 1)
      {
        _wbsPage.ClickPhaseCategory();
      }
      else if (categoryIndex == 2)
      {
        _wbsPage.ClickSystemCategory();
      }
    }
    public void AssertTagDisplayedInCategory(string tagName)
    {
      bool value = _wbsPage.IsTagDisplayedInGrid(tagName);
      Assert.True(value);
    }
    public void AssertTagNotDisplayedInCategory(string tagName)
    {
      bool value = _wbsPage.IsTagDisplayedInGrid(tagName);
      Assert.False(value);
    }
    public void AddWbsTagAndNavigateToTakeoff(int wbsCategory,string wbsTag)
    {
      _navigationMenuPage.ClickEstimateLevelWorkBreakdownLink();
      AddWBSTag(wbsTag, wbsCategory);
      _navigationMenuPage.ClickTakeoffLink();
    }

    public void AddWbsTagAndNavigateToTakeoffGraphical(int wbsCategory, string wbsTag)
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _navigationMenuPage.ClickEstimateLevelWorkBreakdownLink();
      AddWBSTag(wbsTag, wbsCategory);
      _navigationMenuPage.ClickTakeoffGraphicalLink();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }
  }
}
