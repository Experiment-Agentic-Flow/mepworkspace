using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.TakeoffOnSeparateWindow
{
  [Binding]
  public class CancelLinkingItemToAnnotation
  {
    private LinkAndUnlinkHelper _linkUnlinkHelper;

    public CancelLinkingItemToAnnotation(LinkAndUnlinkHelper linkUnlinkHelper)
    {
      _linkUnlinkHelper = linkUnlinkHelper;
    }

    [When(@"the estimator cancels linking the item to an annotation")]
    public void WhenTheEstimatorCancelsLinkingTheItemToAnAnnotation()
    {
      _linkUnlinkHelper.CommonStepsToCancelLinkAnnotation(true);
    }

    [Then(@"the item remains unlinked from the annotation in the Primary Drawing Window and Primary Application Window")]
    public void ThenTheItemRemainsUnlinkedFromTheAnnotationInThePrimaryDrawingWindowAndPrimaryApplicationWindow()
    {
      _linkUnlinkHelper.CommonStepsToVerifyCancelLinking(true, true);
    }
  }
}
