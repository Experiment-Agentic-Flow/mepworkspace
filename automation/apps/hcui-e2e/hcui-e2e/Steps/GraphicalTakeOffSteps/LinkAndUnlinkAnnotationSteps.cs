using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using hcui_e2e.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.GraphicalTakeOffSteps
{
  [Binding]
  public sealed class LinkAndUnlinkAnnotationSteps
  {
    private LinkAndUnlinkHelper _linkUnlinkHelper;

    private EstimateLineItemData _countBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private EstimateLineItemData _lengthAndCountBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[8];
    private EstimateLineItemData _lengthBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[7];

    public LinkAndUnlinkAnnotationSteps(LinkAndUnlinkHelper linkUnlinkHelper)
    {
      _linkUnlinkHelper = linkUnlinkHelper;
    }

    [When(@"the estimator link the annotation")]
    public void WhenTheEstimatorLinkTheAnnotationToTheCountOnlyAssembly()
    {
      _linkUnlinkHelper.CommonStepsToLinkAnnotation(necessaryOnlyGraphical: true);
    }

    [Then(@"the count based item is linked to the annotation")]
    public void ThenTheCountBasedItemIsLinkedToTheAnnotation()
    {
      _linkUnlinkHelper.CommonStepsToVerifyALinkedItem(_countBasedAssembly.MeasureType);
    }

    [Then(@"the length based item is linked to the annotation")]
    public void ThenTheLengthBasedItemIsLinkedToTheAnnotation()
    {
      _linkUnlinkHelper.CommonStepsToVerifyALinkedItem(_lengthBasedAssembly.MeasureType);
    }

    [Then(@"the length and count based item is linked to the annotation")]
    public void ThenTheLengthAndCountBasedItemIsLinkedToTheAnnotation()
    {
      _linkUnlinkHelper.CommonStepsToVerifyALinkedItem(_lengthAndCountBasedAssembly.MeasureType);
    }

    [When(@"the estimator unlink the annotation in the (.*) window")]
    public void WhenTheEstimatorUnlinkTheAnnotationInTheSplit_Window_Takeoff(string WindowName)
    {
      _linkUnlinkHelper.CommonStepsToUnlinkAnnotation(WindowName);
    }

    [Then(@"the count based item is unlinked from the annotation")]
    public void ThenTheCountBasedItemIsUnlinkedFromTheAnnotation()
    {
      _linkUnlinkHelper.CommonStepsToVerifyAnUnlinkedItem(_countBasedAssembly.MeasureType);
    }

    [Then(@"the length based item is unlinked from the annotation")]
    public void ThenTheLengthBasedItemIsUnlinkedFromTheAnnotation()
    {
      _linkUnlinkHelper.CommonStepsToVerifyAnUnlinkedItem(_lengthBasedAssembly.MeasureType);
    }

    [Then(@"the length and count based item is unlinked from the annotation")]
    public void ThenTheLengthAndCountBasedItemIsUnlinkedFromTheAnnotation()
    {
      _linkUnlinkHelper.CommonStepsToVerifyAnUnlinkedItem(_lengthAndCountBasedAssembly.MeasureType);
    }
  }
}
