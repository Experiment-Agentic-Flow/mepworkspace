using hcui_e2e.Helpers.Closeout;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.CloseoutSteps
{
  [Binding]
  public class IndirectLaborSteps
  {
    private CommonHelper _commonHelper;
    private NavigationMenuPage _navigationMenuPage;
    private LaborPage _laborPage;
    private IndirectLaborHelper _indirectLaborHelper;
    private IndirectLaborPage _indirectLaborPage;
    private NavigationHelper _navigationHelper;
    private FinalPricingPage _finalPricingPage;
    private ProjectHelper _projectHelper;
    private List<CloseoutLineItemData> closeoutDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/DirectLabor.json"));
    public IndirectLaborSteps(CommonHelper commonHelper, NavigationMenuPage navigationMenuPage, LaborPage laborPage, IndirectLaborHelper indirectLaborHelper, IndirectLaborPage indirectLaborPage, NavigationHelper navigationHelper, ProjectHelper projectHelper, FinalPricingPage finalPricingPage)
    {
      _commonHelper = commonHelper;
      _navigationMenuPage = navigationMenuPage;
      _laborPage = laborPage;
      _indirectLaborHelper = indirectLaborHelper;
      _indirectLaborPage = indirectLaborPage;
      _navigationHelper = navigationHelper;
      _projectHelper = projectHelper;
      _finalPricingPage = finalPricingPage;
    }

    [When(@"the estimator adds indirect labor")]
    public void WhenTheEstimatorAddsIndirectLabor()
    {
      _indirectLaborHelper.AddIndirectLabor(closeoutDataList[0]);
    }

    [Then(@"indirect labor should be calculated based on added value")]
    public void ThenIndirectLaborShouldBeCalculatedBasedOnAddedValue()
    {
      _indirectLaborHelper.VerifyCalculatedTotalValues(closeoutDataList[0]);
    }
  }
}
