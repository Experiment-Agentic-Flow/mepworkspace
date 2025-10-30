//using liveCount_e2e.Helper;
//using MEP.automation.graphicalTakeoff.TestData;
//using Newtonsoft.Json;
//using System.Collections.Generic;
//using System.IO;
//using TechTalk.SpecFlow;

//namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.LinkToEstimating
//{
//  [Binding]
//  internal class LinkToEstimatingUnlinkedLengthAnnotationFeatureSteps
//  {
//    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;

//    //Coordinate Data
//    private CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];

//    public LinkToEstimatingUnlinkedLengthAnnotationFeatureSteps
//    (
//      DebugToolsSidePanelHelper debugToolsSidePanelHelper
//    )
//    {
//      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
//    }

//    [When(@"the estimator links the unlinked length annotation to estimating")]
//    public void WhenTheEstimatorLinksTheUnlinkedLengthAnnotationToEstimating()
//    {
//      PointCoords[] xyPointCoords = { new(85, 85) };
//      _debugToolsSidePanelHelper.LinkAnnotationToEstimating("Length", xyPointCoords);
//    }
//  }
//}
