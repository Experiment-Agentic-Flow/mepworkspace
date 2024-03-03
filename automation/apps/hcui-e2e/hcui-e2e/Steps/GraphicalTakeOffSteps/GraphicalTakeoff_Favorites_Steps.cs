using hcui_e2e.Helpers.Common;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.GraphicalTakeOffSteps
{
  [Binding]
  public class GraphicalTakeoff_Favorites_Steps
  {
    private CommonHelper _commonHelper;

    public GraphicalTakeoff_Favorites_Steps(
       CommonHelper commonHelper
      )
    {
      _commonHelper = commonHelper;
    }

    [When(@"the estimator takeoff a Count based Trade Service item from New Favorites in Graphical Takeoff")]
    public void WhenTheEstimatorTakeoffACountBasedTradeServiceItemFromNewFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemFromFavoritesInGraphical(true);
    }

    [When(@"the estimator takeoff a Length based Trade Service item from New Favorites in Graphical Takeoff")]
    public void WhenTheEstimatorTakeoffALengthBasedTradeServiceItemFromNewFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemInGraphical(true);
    }

    [When(@"the estimator takeoff a Count based Item Library item from Favorites in Graphical Takeoff")]
    public void WhenTheEstimatorTakeoffACountBasedItemLibraryItemFromFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedItemLibraryItemFromFavoritesInGraphical(true);
    }

    [When(@"the estimator takeoff after adding a count based Favorites item to a Length only assembly")]
    public void WhenTheEstimatorChooseToGraphicalTakeOffALengthOnlyAssemblyAndACountBasedFavoritesItem()
    {
      _commonHelper.CommonStepsToTakeoffALengthOnlyAssemblyItemAfterAddingFavoriteItemInGraphical(true);
    }

    [When(@"the estimator takeoff a Length based Item Library item from Favorites in Graphical Takeoff")]
    public void WhenTheEstimatorTakeoffALengthBasedItemLibraryItemFromFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedItemLibraryItemFromFavoritesInGraphical();
    }

    [When(@"the estimator takeoff a length and count Assembly from Favorites in Graphical Takeoff")]
    public void WhenTheEstimatorTakeoffALengthAndCountAssemblyFromFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthAndCountBasedAssemblyFromFavoritesInGraphical();
    }
  }
}
