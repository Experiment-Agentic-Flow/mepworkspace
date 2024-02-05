using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.CustomAssembly;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using OpenQA.Selenium.DevTools.V100.CSS;

namespace hcui_e2e.Helpers.Takeoff.EstimateAssemblies
{
  public class TakeoffEstimateAssembliesHelper
  {
    private ContentSearchPage _contentSearchPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private AddAssemblyPage _addAssemblyPage;
    private CommonHelper _commonHelper;
    private TakeoffAssembliesHelper _takeoffAssembliesHelper;

    public TakeoffEstimateAssembliesHelper(
       TakeoffAssembliesHelper takeoffAssembliesHelper, AddAssemblyPage addAssemblyPage, CommonHelper commonHelper, ContentSearchPage contentSearchPage, Spinners spinner,
      WaitHelper waitHelper
      )
    {
      _addAssemblyPage = addAssemblyPage;
      _contentSearchPage = contentSearchPage;
      _commonHelper = commonHelper;
      _spinner = spinner;
      _takeoffAssembliesHelper = takeoffAssembliesHelper;
      _waitHelper = waitHelper;
    }

    public void TakeoffCustomAssembly(EstimateLineItemData content, string quantity, bool takeoffAssembly = false)
    {
      _commonHelper.CommonStepsToEnterDataInTakeoffPanel(content, quantity, takeoffAssembly);
      _commonHelper.CommonStepsAfterTakeoffAssembly();
    }
  }
}
