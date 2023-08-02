using Gherkin.Ast;
using liveCount_e2e.TestData.Circle;
using MEP.automation.graphicalTakeoff.Pages;
using System.Collections;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Helper
{
  public class LC_AssertHelper
  {
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;


    public LC_AssertHelper(GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage, ScenarioContext scenarioContext)
    {
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }
    public void CircleAssertHelper(CircleAreaPerimeter scaleChangeData)
    {
      Assert.Equal(scaleChangeData.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(scaleChangeData.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }
  }
}
