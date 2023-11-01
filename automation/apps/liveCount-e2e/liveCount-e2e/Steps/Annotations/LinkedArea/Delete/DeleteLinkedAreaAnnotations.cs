using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.LinkedArea.Delete
{
  [Binding]
  internal class DeleteLinkedAreaAnnotations
  {
    #region Data

    CanvasToasterMessages undeleteAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[6];

    #endregion data

    #region Private Variables

    private CanvasToasterPage _canvasToasterPage;

    #endregion Private Variables

    #region Constructor

    public DeleteLinkedAreaAnnotations
      (
      CanvasToasterPage canvasToasterPage
      )
    {
      _canvasToasterPage = canvasToasterPage;
    }

    #endregion Constructor

    [Then(@"the estimator validates the toaster for undeleted linked annotation")]
    public void ThenTheEstimatorValidatesTheToasterForUndeletedLinkedAnnotation()
    {
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(undeleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }
  }
}
