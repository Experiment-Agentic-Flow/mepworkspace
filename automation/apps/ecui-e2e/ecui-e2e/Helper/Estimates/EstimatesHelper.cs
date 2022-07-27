using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.Estimates;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Helper.Estimates
{
  public class EstimatesHelper
  {
    private EstimatesPage _estimatesPage;
    private SpinnerContainerPage _spinnerContainerPage;

    public EstimatesHelper(EstimatesPage estimatesPage, SpinnerContainerPage spinnerContainerPage)
    {
      _estimatesPage = estimatesPage;
      _spinnerContainerPage = spinnerContainerPage;
    }

    public void ClickCreateEstimateButton()
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _estimatesPage.ClickCreateEstimateButton();
    }
  }
}
