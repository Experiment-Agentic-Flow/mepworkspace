using ecui_e2e.Helper.Common;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.CostLibraries;
using MEP.automation.core.Helpers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Helper.Projects
{
  public class ProjectsHelper
  {
    private SpinnerContainerPage _spinnerContainerPage;
    private ActionsHelper _actionsHelper;
    private SnackbarPage _snackbarPage;
    private MemoImageTab _memoImageTab;
    private RandomGeneratorHelper _randomGeneratorHelper;

    public ProjectsHelper(SpinnerContainerPage spinnerContainerPage, ActionsHelper actionsHelper, SnackbarPage snackbarPage, MemoImageTab memoImageTab, RandomGeneratorHelper randomGeneratorHelper)
    {
      _spinnerContainerPage = spinnerContainerPage;
      _actionsHelper = actionsHelper;
      _snackbarPage = snackbarPage;
      _memoImageTab = memoImageTab;
      _randomGeneratorHelper = randomGeneratorHelper;
    }

    public void AddProjectImage(string filePath)
    {
      _memoImageTab.AddImage(filePath);
      _snackbarPage.WaitForSnackbarToBeVisible();
      _snackbarPage.WaitForSnackbarToBeInvisible();
    }
  }
}
