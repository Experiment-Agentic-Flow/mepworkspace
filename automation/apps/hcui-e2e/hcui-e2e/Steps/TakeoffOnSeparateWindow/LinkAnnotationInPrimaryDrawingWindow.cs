using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using hcui_e2e.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.TakeoffOnSeparateWindow
{
  [Binding]
  public class LinkAnnotationInPrimaryDrawingWindow
  {
    private CommonHelper _commonHelper;
    private LinkAndUnlinkHelper _linkUnlinkHelper;

    private EstimateLineItemData _countBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private EstimateLineItemData _countBasedTradeServiceContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private EstimateLineItemData _lengthAndCountBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[8];
    private EstimateLineItemData _lengthBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[7];
    private EstimateLineItemData _lengthBasedTradeServiceFavoriteItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"))[10];

    public LinkAnnotationInPrimaryDrawingWindow(CommonHelper commonHelper, LinkAndUnlinkHelper linkUnlinkHelper)
    {
      _commonHelper = commonHelper;
      _linkUnlinkHelper = linkUnlinkHelper;
    }

    [Given(@"the estimator takeoff a Count based Trade Service item in Graphical Takeoff without Annotations")]
    public void GivenTheEstimatorTakeoffACountBasedTradeServiceItemInGraphicalTakeoffWithoutAnnotations()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemInGraphicalWithoutAnnotations();
    }

    [Given(@"the estimator takeoff a Length based Estimate Item in Graphical Takeoff without Annotations")]
    public void GivenTheEstimatorTakeoffALengthBasedEstimateItemInGraphicalTakeoffWithoutAnnotations()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedEstimateItemInGraphicalWithoutAnnotations();
    }

    [Given(@"the estimator takeoff a Count based Estimate Item in Graphical Takeoff without Annotations")]
    public void GivenTheEstimatorTakeoffACountBasedEstimateItemInGraphicalTakeoffWithoutAnnotations()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedEstimateItemInGraphicalWithoutAnnotations();
    }

    [Given(@"the estimator takeoff a Length based Favorite Item in Graphical Takeoff without Annotations")]
    public void GivenTheEstimatorTakeoffALengthBasedFavoriteItemInGraphicalTakeoffWithoutAnnotations()
    {
      _commonHelper.CommonStepsToTakeoffALengthOrCountBasedTradeServiceItemInGraphical(_lengthBasedTradeServiceFavoriteItem, true, true);
      _commonHelper.CommonStepsToDrawInCanvasUsingCanvasToolLengthIcon();
    }

    [Given(@"the estimator takeoff a Count based Favorite Item in Graphical Takeoff without Annotations")]
    public void GivenTheEstimatorTakeoffACountBasedFavoriteItemInGraphicalTakeoffWithoutAnnotations()
    {
      _commonHelper.CommonStepsToTakeoffALengthOrCountBasedTradeServiceItemInGraphical(_countBasedTradeServiceContent, true, true);
      _commonHelper.CommonStepsToDrawInCanvasUsingCanvasToolCountIcon();
    }

    [When(@"the estimator link the annotation in Primary Drawing Window")]
    public void WhenTheEstimatorLinkTheAnnotationInPrimaryDrawingWindow()
    {
      _linkUnlinkHelper.CommonStepsToLinkAnnotation(true);
    }

    [Then(@"the count based item is linked to the annotation in Primary Drawing and Primary Application Windows")]
    public void ThenTheCountBasedItemIsLinkedToTheAnnotationInPrimaryDrawingAndPrimaryApplicationWindows()
    {
      _linkUnlinkHelper.CommonStepsToVerifyALinkedItem(_countBasedAssembly.MeasureType, true, true, true);
    }

    [Then(@"the length based item is linked to the annotation in Primary Drawing and Primary Application Windows")]
    public void ThenTheLengthBasedItemIsLinkedToTheAnnotationInPrimaryDrawingAndPrimaryApplicationWindows()
    {
      _linkUnlinkHelper.CommonStepsToVerifyALinkedItem(_lengthBasedAssembly.MeasureType, true, true, true);
    }

    [Then(@"the length and count based item is linked to the annotation in Primary Drawing and Primary Application Windows")]
    public void ThenTheLengthAndCountBasedItemIsLinkedToTheAnnotationInPrimaryDrawingAndPrimaryApplicationWindows()
    {
      _linkUnlinkHelper.CommonStepsToVerifyALinkedItem(_lengthAndCountBasedAssembly.MeasureType, true, true, true);
    }
  }
}
