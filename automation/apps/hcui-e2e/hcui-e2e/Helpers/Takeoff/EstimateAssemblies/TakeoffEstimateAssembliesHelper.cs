using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.TestData;

namespace hcui_e2e.Helpers.Takeoff.EstimateAssemblies
{
  public class TakeoffEstimateAssembliesHelper
  {
    private CommonHelper _commonHelper;
    private ContentSearchPage _contentSearchPage;

    public TakeoffEstimateAssembliesHelper(
      CommonHelper commonHelper, ContentSearchPage contentSearchPage)
    {
      _contentSearchPage = contentSearchPage;
      _commonHelper = commonHelper;
    }

    public void MakeCustomAssemblyDescriptionUnique()
    {
      _contentSearchPage.WaitForNotUniqueDescriptionToBeDisplayed();
      _contentSearchPage.AppendCustomToDescription();
    }

    public void TakeoffCustomAssembly(EstimateLineItemData content, string quantity, bool takeoffAssembly = false)
    {
      MakeCustomAssemblyDescriptionUnique();
      _commonHelper.CommonStepsToEnterDataInTakeoffPanel(content, quantity, takeoffAssembly);
      _commonHelper.CommonStepsAfterTakeoff();
    }
  }
}
