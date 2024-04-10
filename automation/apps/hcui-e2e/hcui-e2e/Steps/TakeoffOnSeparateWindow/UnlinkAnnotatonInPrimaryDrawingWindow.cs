using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using hcui_e2e.TestData;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.TakeoffOnSeparateWindow
{
  [Binding]
  public class UnlinkAnnotatonInPrimaryDrawingWindow
  {
    private LinkAndUnlinkHelper _linkUnlinkHelper;

    private EstimateLineItemData _countBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private EstimateLineItemData _lengthAndCountBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[8];
    private EstimateLineItemData _lengthBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[7];

    public UnlinkAnnotatonInPrimaryDrawingWindow(LinkAndUnlinkHelper linkUnlinkHelper)
    {
      _linkUnlinkHelper = linkUnlinkHelper;
    }

    [Then(@"the count based item is unlinked from the annotation in the Primary Drawing Window and Primary Application Window")]
    public void ThenTheCountBasedItemIsUnlinkedFromTheAnnotationInThePrimaryDrawingWindowAndPrimaryApplicationWindow()
    {
      _linkUnlinkHelper.CommonStepsToVerifyAnUnlinkedItem(_countBasedAssembly.MeasureType, true, true, true);
    }

    [Then(@"the length based item is unlinked from the annotation in the Primary Drawing Window and Primary Application Window")]
    public void ThenTheLengthBasedItemIsUnlinkedFromTheAnnotationInThePrimaryDrawingWindowAndPrimaryApplicationWindow()
    {
      _linkUnlinkHelper.CommonStepsToVerifyAnUnlinkedItem(_lengthBasedAssembly.MeasureType, true, true, true);
    }

    [Then(@"the length and count based item is unlinked from the annotation in the Primary Drawing Window and Primary Application Window")]
    public void ThenTheLengthAndCountBasedItemIsUnlinkedFromTheAnnotationInThePrimaryDrawingWindowAndPrimaryApplicationWindow()
    {
      _linkUnlinkHelper.CommonStepsToVerifyAnUnlinkedItem(_lengthAndCountBasedAssembly.MeasureType, true, true, true);
    }

  }
}
