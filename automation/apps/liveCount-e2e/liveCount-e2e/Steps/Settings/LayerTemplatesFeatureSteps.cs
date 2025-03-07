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

    [Then(@"the estimator deletes the layer template")]
    public void ThenTheEstimatorDeletesTheLayerTemplate()
    {
      _layerTemplatesHelper.ValidateEnterUniqueTemplateName(LayerTemplateProperties.layerTemplateNames[2]);
      _layerTemplatesHelper.DeleteLayerTemplate(LayerTemplateProperties.layerTemplateNames[2]);
    }

    [Then(@"the estimator validates the created layer template")]
    public void ThenTheEstimatorValidatesTheCreatedLayerTemplate()
    {
      LayerTemplatesAssertHelper(LayerTemplateProperties.layerTemplateNames[2], LayerTemplateProperties.industryMechanical, LayerTemplateProperties.newLayerTemplateDescription);
    }

    [When(@"the estimator creates a new layer template")]
    public void WhenTheEstimatorCreatesANewLayerTemplate()
    {
      CreateLayerTemplate();
    }

    private void CreateLayerTemplate()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _layerTemplatesPage.ClickLayerTemplatesLink();
      _waitHelper.PowerNap("medium");
      LayerTemplatesAssertHelper(LayerTemplateProperties.layerTemplateNames[0], LayerTemplateProperties.industryElectricalItc, LayerTemplateProperties.existingElecLayerTemplateDescription,0, 1, 2);
      _waitHelper.PowerNap("medium");
      LayerTemplatesAssertHelper(LayerTemplateProperties.layerTemplateNames[1], LayerTemplateProperties.industryMechanical, LayerTemplateProperties.existingMechLayerTemplateDescription, 3, 4, 5);
      _waitHelper.PowerNap("large");
      _layerTemplatesHelper.DeleteLayerTemplateIfOneExistsThenCreate
        (
        LayerTemplateProperties.layerTemplateNames,
        LayerTemplateProperties.industryMechanical,
        LayerTemplateProperties.newLayerTemplateDescription,
        LayerTemplateProperties.layer1,
        LayerTemplateProperties.layer2,
        LayerTemplateProperties.style1,
        LayerTemplateProperties.style2
        );
    }

    #endregion Scenario: Create Layer template

    #region Scenario: Edit Layer Template

    [Then(@"the estimator deletes the updated layer template")]
    public void ThenTheEstimatorDeletesTheUpdatedLayerTemplate()
    {
      _layerTemplatesHelper.DeleteLayerTemplate(LayerTemplateProperties.updatedLayerTemplateName);
    }

    [Then(@"the estimator validates the edited layer template")]
    public void ThenTheEstimatorValidatesTheEditedLayerTemplate()
    {
      LayerTemplatesAssertHelper(LayerTemplateProperties.updatedLayerTemplateName, LayerTemplateProperties.updatedIndustry, LayerTemplateProperties.updatedTemplateDescription);
    }

    [When(@"the estimator edits the existing layer template")]
    public void WhenTheEstimatorEditsTheExistingLayerTemplate()
    {
      _layerTemplatesHelper.EditExistingLayerTemplate
        (
        LayerTemplateProperties.layerTemplateNames[2],
        LayerTemplateProperties.updatedLayerTemplateName,
        LayerTemplateProperties.industryElectrical,
        LayerTemplateProperties.updatedTemplateDescription
        );
    }

    #endregion Scenario: Edit Layer Template

    #region Scenario: Delete Layer Template

    [Then(@"the estimator validates the list of layer templates")]
    public void ThenTheEstimatorValidatesTheListOfLayerTemplates()
    {
      Assert.Equal(0, _layerTemplatesPage.ReturnCountOfAllLayerTemplatesDisplayed());
    }

    [When(@"the estimator deletes existing layer template")]
    public void WhenTheEstimatorDeletesExistingLayerTemplate()
    {
      _waitHelper.PowerNap("large");
      _layerTemplatesHelper.DeleteLayerTemplate(LayerTemplateProperties.layerTemplateNames[2]);
    }

    #endregion Scenario: Delete Layer Template

    #region Scenario: Import Layer Template to the canvas

    [Then(@"the estimator deletes the imported layer template")]
    public void ThenTheEstimatorDeletesTheImportedLayerTemplate()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _layerTemplatesPage.ClickLayerTemplatesLink();
      _layerTemplatesHelper.DeleteLayerTemplate(LayerTemplateProperties.layerTemplateNames[2]);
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
      CreateLayerTemplate();
      _headerPage.ClickGoBackLink();
      _waitHelper.PowerNap("large");
      _canvasLayerHelper.ImportLayerTemplate(LayerTemplateProperties.layerTemplateNames[2]);
    }

    private void LayerTemplatesAssertHelper(string name, string industry, string description, int indexName=0, int indexIndustry=1, int indexDescription=2)
    {
      _layerTemplatesPage.ClickLayerTemplateListRow(name);
      _waitHelper.PowerNap("large");
      Assert.Equal(name, _layerTemplatesPage.ReturnTextLayerTemplateListRowName(indexName));
      Assert.Equal(industry, _layerTemplatesPage.ReturnTextLayerTemplateListRowIndustry(indexIndustry));
      Assert.Equal(description, _layerTemplatesPage.ReturnTextLayerTemplateListRowDescription(indexDescription));
    }

    #endregion Scenario: Import Layer Template to the canvas
  }
}
