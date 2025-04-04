using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.settings.Helper;
using MEP.automation.settings.Pages;
using MEP.automation.settings.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Settings
{
  [Binding]
  internal class LayerTemplatesFeatureSteps
  {
    #region Private Variables

    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLayerPage _canvasLayerPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private HeaderPage _headerPage;
    private LayerTemplatesHelper _layerTemplatesHelper;
    private LayerTemplatesPage _layerTemplatesPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private LayerTemplates LayerTemplateProperties = JsonConvert.DeserializeObject<List<LayerTemplates>>(File.ReadAllText(@"TestData/LayerTemplates.json"))[0];

    #endregion Data

    #region Constructor

    public LayerTemplatesFeatureSteps
     (
     CanvasSetupHelper canvasSetupHelper,
     CanvasLayerPage canvasLayerPage,
     CanvasLayerHelper canvasLayerHelper,
     HeaderPage headerPage,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     LayerTemplatesHelper layerTemplatesHelper,
     LayerTemplatesPage layerTemplatesPage,
     WaitHelper waitHelper
     )
    {
      _canvasLayerPage = canvasLayerPage;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _headerPage = headerPage;
      _layerTemplatesHelper = layerTemplatesHelper;
      _layerTemplatesPage = layerTemplatesPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    #region Scenario: Create Layer template

    [Given(@"the estimator verifies default layer templates are present")]
    public void GivenTheEstimatorVerifiesDefaultLayerTemplatesArePresent()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _layerTemplatesPage.ClickLayerTemplatesLink();
      LayerTemplatesAssertHelper(0, "Commercial (Electrical)", "Electrical,ICT", "For Office or Warehouse Buildings");
      LayerTemplatesAssertHelper(1, "Commercial (Mechanical)", "Mechanical", "For Commercial Mechanical Projects");
      DeleteDefaultLayerTemplates();
    }

    [Then(@"the estimator deletes the created layer template")]
    public void ThenTheEstimatorDeletesTheCreatedLayerTemplate()
    {
      _layerTemplatesHelper.ValidateEnterUniqueTemplateName(LayerTemplateProperties.layerTemplateName);
      _layerTemplatesHelper.DeleteLayerTemplate(LayerTemplateProperties.layerTemplateName);
      Assert.Equal(0, _layerTemplatesPage.ReturnCountOfAllLayerTemplatesDisplayed());
    }

    [Then(@"the estimator validates the created layer template")]
    public void ThenTheEstimatorValidatesTheCreatedLayerTemplate()
    {
      LayerTemplatesAssertHelper
        (0,
        LayerTemplateProperties.layerTemplateName,
        LayerTemplateProperties.industryMechanical,
        LayerTemplateProperties.newLayerTemplateDescription);
    }

    [When(@"the estimator creates a new layer template")]
    public void WhenTheEstimatorCreatesANewLayerTemplate()
    {
      _layerTemplatesHelper.DeleteLayerTemplateIfOneExists(LayerTemplateProperties.layerTemplateName);
      _layerTemplatesHelper.CreateLayerTemplate
        (
        LayerTemplateProperties.layerTemplateName,
        LayerTemplateProperties.industryMechanical,
        LayerTemplateProperties.newLayerTemplateDescription,
        LayerTemplateProperties.layer1,
        LayerTemplateProperties.layer2,
        LayerTemplateProperties.style1,
        LayerTemplateProperties.style2);
    }

    #endregion Scenario: Create Layer template

    #region Scenario: Edit Layer Template

    [Then(@"the estimator deletes the updated layer template")]
    public void ThenTheEstimatorDeletesTheUpdatedLayerTemplate()
    {
      _layerTemplatesHelper.DeleteLayerTemplate(LayerTemplateProperties.updatedLayerTemplateName);
      Assert.Equal(0, _layerTemplatesPage.ReturnCountOfAllLayerTemplatesDisplayed());
    }

    [Then(@"the estimator validates the edited layer template")]
    public void ThenTheEstimatorValidatesTheEditedLayerTemplate()
    {
      LayerTemplatesAssertHelper
        (0,
        LayerTemplateProperties.updatedLayerTemplateName,
        LayerTemplateProperties.updatedIndustry,
        LayerTemplateProperties.updatedTemplateDescription
        );
    }

    [When(@"the estimator edits the existing layer template")]
    public void WhenTheEstimatorEditsTheExistingLayerTemplate()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _layerTemplatesPage.ClickLayerTemplatesLink();
      DeleteDefaultLayerTemplates();
      _layerTemplatesHelper.DeleteLayerTemplateIfOneExists(LayerTemplateProperties.layerTemplateName);
      _layerTemplatesHelper.CreateLayerTemplate
        (
        LayerTemplateProperties.layerTemplateName,
        LayerTemplateProperties.industryMechanical,
        LayerTemplateProperties.newLayerTemplateDescription,
        LayerTemplateProperties.layer1,
        LayerTemplateProperties.layer2,
        LayerTemplateProperties.style1,
        LayerTemplateProperties.style2
        );
      _layerTemplatesHelper.EditExistingLayerTemplate
      (
      LayerTemplateProperties.layerTemplateName,
      LayerTemplateProperties.updatedLayerTemplateName,
      LayerTemplateProperties.industryElectrical,
      LayerTemplateProperties.updatedTemplateDescription
      );
    }

    #endregion Scenario: Edit Layer Template

    #region Scenario: Import Layer Template to the canvas

    [Then(@"the estimator deletes the imported layer template")]
    public void ThenTheEstimatorDeletesTheImportedLayerTemplate()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _layerTemplatesPage.ClickLayerTemplatesLink();
      _layerTemplatesHelper.DeleteLayerTemplate(LayerTemplateProperties.layerTemplateName);
      Assert.Equal(0, _layerTemplatesPage.ReturnCountOfAllLayerTemplatesDisplayed());
    }

    [Then(@"the estimator validates the imported layer template")]
    public void ThenTheEstimatorValidatesTheImportedLayerTemplate()
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(LayerTemplateProperties.layer1, _canvasLayerPage.ReturnTextFromLayerList(1));
      _waitHelper.PowerNap("large");
      Assert.Equal(LayerTemplateProperties.layer2, _canvasLayerPage.ReturnTextFromLayerList(2));
    }

    [When(@"the estimator imports a layer template to the canvas")]
    public void WhenTheEstimatorImportsALayerTemplateToTheCanvas()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _layerTemplatesPage.ClickLayerTemplatesLink();
      DeleteDefaultLayerTemplates();
      _layerTemplatesHelper.DeleteLayerTemplateIfOneExists(LayerTemplateProperties.layerTemplateName);
      _layerTemplatesHelper.CreateLayerTemplate
        (
        LayerTemplateProperties.layerTemplateName,
        LayerTemplateProperties.industryMechanical,
        LayerTemplateProperties.newLayerTemplateDescription,
        LayerTemplateProperties.layer1,
        LayerTemplateProperties.layer2,
        LayerTemplateProperties.style1,
        LayerTemplateProperties.style2
        );
      _headerPage.ClickGoBackLink();
      _waitHelper.PowerNap("large");
      _canvasLayerHelper.ImportLayerTemplate(LayerTemplateProperties.layerTemplateName);
    }

    #endregion Scenario: Import Layer Template to the canvas

    private void DeleteDefaultLayerTemplates()
    {
      _layerTemplatesHelper.DeleteLayerTemplate(LayerTemplateProperties.layerTemplateNames[0]);
      _layerTemplatesHelper.DeleteLayerTemplate(LayerTemplateProperties.layerTemplateNames[1]);
    }

    private void LayerTemplatesAssertHelper(int rowIndex, string name, string industry, string description)
    {
      _layerTemplatesPage.ClickLayerTemplateListRow(rowIndex);
      _waitHelper.PowerNap("large");
      Assert.Equal(name, _layerTemplatesPage.ReturnTextLayerTemplateListRowName(rowIndex));
      Assert.Equal(industry, _layerTemplatesPage.ReturnTextLayerTemplateListRowIndustry(rowIndex));
      Assert.Equal(description, _layerTemplatesPage.ReturnTextLayerTemplateListRowDescription(rowIndex));
    }
  }
}
