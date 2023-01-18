using liveCount_e2e.Helper;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.LinkToEstimating
{
  [Binding]
  internal class LinkToEstimatingUnlinkedLengthAnnotationFeatureSteps
  {
    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];

    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;

    public LinkToEstimatingUnlinkedLengthAnnotationFeatureSteps
    (
      DebugToolsSidePanelHelper debugToolsSidePanelHelper
    )
    {
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
    }

    [When(@"the estimator links the unlinked length annotation to estimating")]
    public void WhenTheEstimatorLinksTheUnlinkedLengthAnnotationToEstimating()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord
      };
      _debugToolsSidePanelHelper.LinkAnnotationToEstimating("Length", xyCoords);
    }
  }
  }
