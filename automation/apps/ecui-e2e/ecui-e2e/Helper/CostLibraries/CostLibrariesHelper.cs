using ecui_e2e.Helper.Common;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.CostLibraries;
using ecui_e2e.Pages.SystemLevelTables;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Helper.CostLibraries
{
  public class CostLibrariesHelper
  {
    private CostLibrariesPage _costLibrariesPage;
    private CostLibraryCreationWizardPage _costLibraryCreationWizardPage;
    private SpinnerContainerPage _spinnerContainerPage;

    public CostLibrariesHelper(CostLibraryCreationWizardPage costLibraryCreationWizardPage, SpinnerContainerPage spinnerContainerPage, CostLibrariesPage costLibrariesPage)
    {
      _costLibraryCreationWizardPage = costLibraryCreationWizardPage;
      _spinnerContainerPage = spinnerContainerPage;
      _costLibrariesPage = costLibrariesPage;
    }

    public void ClickCreateButtonInTheCLCreationWizard()
    {
      _costLibraryCreationWizardPage.ClickCreateButton();
      _spinnerContainerPage.WaitForSpinnerToBeVisible();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }

    public void ClickCostLibraryCardByIndex(int index)
    {
      _costLibrariesPage.ClickCostLibraryCardByIndex(index);
      _spinnerContainerPage.WaitForSpinnerToBeVisible();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }

    public void CreateNewCostLibrary()
    {
      _costLibrariesPage.ClickAddCostLibraryButton();
      this.ClickCreateButtonInTheCLCreationWizard();
    }

    // Opens a user-defined cost library if one already exists; if not, a new cost library is created.
    public void OpenAUserDefinedCostLibrary()
    {
      List<string> libraries = _costLibrariesPage.GetListOfCostLibraries();
      if (libraries.Count > 1)
      {
        int index = libraries.FindIndex(library => library != "BNI Cost Library");
        ClickCostLibraryCardByIndex(index);
      }
      else
      {
        this.CreateNewCostLibrary();
      }
    }
  }
}
