using hcui_e2e.Helpers.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.CloseoutSteps
{
  [Binding]
  public class CloseoutSteps
  {
    private CommonHelper _commonHelper;
    public CloseoutSteps(CommonHelper commonHelper)
    {
      _commonHelper = commonHelper;
    }

    [Given(@"the estimator takeoff an item and navigates to closeout")]
    public void GivenTheEstimatorTakeoffAnItemAndNavigatesToCloseout()
    {
      _commonHelper.CommonStepsToTakeoffCustomItemAndNavigateToCloseout();
    }
  }
}
