using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.NavigationMenu;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.CloseoutSteps
{
  [Binding]
  public class CloseoutSteps
  {
    private CommonHelper _commonHelper;
    private NavigationMenuPage _navigationMenuPage;
    private LaborPage _laborPage;
    public CloseoutSteps(CommonHelper commonHelper,NavigationMenuPage navigationMenuPage, LaborPage laborPage)
    {
      _commonHelper = commonHelper;
      _navigationMenuPage = navigationMenuPage;
      _laborPage = laborPage;
    }

    [Given(@"the estimator takeoff an item and navigates to closeout")]
    public void GivenTheEstimatorTakeoffAnItemAndNavigatesToCloseout()
    {
      _commonHelper.CommonStepsToTakeoffCustomItemAndNavigateToCloseout();
    }
    [Given(@"the estimator navigates to closeout subcontractors page")]
    public void GivenTheEstimatorNavigatesToCloseoutSubcontractorsPage()
    {
      _commonHelper.CommonStepsToNavigateToCloseout();
      _navigationMenuPage.ClickSubContractorsLink();
    }
    [Given(@"the estimator navigates to closeout indirect labor page")]
    public void GivenTheEstimatorNavigatesToCloseoutIndirectLaborPage()
    {
      _commonHelper.CommonStepsToNavigateToCloseout();
      _navigationMenuPage.ClickLabourLink();
      _laborPage.ClickIndirectLabor();
    }
    [Given(@"the estimator navigates to indirect labor page")]
    public void GivenTheEstimatorNavigatesToIndirectLaborPage()
    {
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickLabourLink();
      _laborPage.ClickIndirectLabor();
    }

  }
}
