using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;
using MEP.automation.graphicalTakeoff.Helper;
using liveCount_e2e.Helper;

namespace liveCount_e2e.Steps.Scales
{
  [Binding]
  public class CircleScalesSteps
  {
    private CanvasSetupHelper _canvasSetupHelper;

    public CircleScalesSteps(CanvasSetupHelper canvasSetupHelper)
    {
      _canvasSetupHelper = canvasSetupHelper;
    }

    [When(@"the estimator updates circle scale")]
    public void WhenTheEstimatorUpdatesCircleScale()
    {

      _canvasSetupHelper.LaunchCanvas();
    }

    [Then(@"the estimator validates the circle quantities updated")]
    public void ThenTheEstimatorValidatesTheCircleQuantitiesUpdated()
    {
      // validate the area
      // validate the perimeter
    }

  }
}
