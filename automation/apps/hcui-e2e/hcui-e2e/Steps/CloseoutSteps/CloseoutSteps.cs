using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.NavigationMenu;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.CloseoutSteps
{
  [Binding]
  public class CloseoutSteps
  {
    private CommonHelper _commonHelper;
    private NavigationMenuPage _navigationMenuPage;
    public CloseoutSteps(CommonHelper commonHelper,NavigationMenuPage navigationMenuPage)
    {
      _commonHelper = commonHelper;
      _navigationMenuPage = navigationMenuPage;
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

  }
}
