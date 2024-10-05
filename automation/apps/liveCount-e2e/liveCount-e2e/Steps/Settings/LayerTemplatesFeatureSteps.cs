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

    private void CreateLayerTemplate()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _layerTemplatesPage.ClickLayerTemplatesLink();
      _layerTemplatesHelper.DeleteLayerTemplateIfOneExistsThenCreate
        (
        LayerTemplateProperties.layerTemplateName,
        LayerTemplateProperties.industryElectrical,
        LayerTemplateProperties.templateDescription,
        LayerTemplateProperties.layer1,
        LayerTemplateProperties.layer2,
        LayerTemplateProperties.style1,
        LayerTemplateProperties.style2
        );
    }

    [When(@"the estimator creates a new layer template")]
    public void WhenTheEstimatorCreatesANewLayerTemplate()
    {
      CreateLayerTemplate();
    }

    [Then(@"the estimator validates the created layer template")]
    public void ThenTheEstimatorValidatesTheCreatedLayerTemplate()
    {
      LayerTemplatesAssertHelper(LayerTemplateProperties.layerTemplateName, LayerTemplateProperties.industryElectrical, LayerTemplateProperties.templateDescription);
    }

    [Then(@"the estimator deletes the layer template")]
    public void ThenTheEstimatorDeletesTheLayerTemplate()
    {
      _layerTemplatesHelper.ValidateEnterUniqueTemplateName(LayerTemplateProperties.layerTemplateName);
      _layerTemplatesHelper.DeleteLayerTemplate(LayerTemplateProperties.layerTemplateName);
    }

    #endregion Scenario: Create Layer template

    #region Scenario: Edit Layer Template

    [When(@"the estimator edits the existing layer template")]
    public void WhenTheEstimatorEditsTheExistingLayerTemplate()
    {
      _layerTemplatesHelper.EditExistingLayerTemplate
        (
        LayerTemplateProperties.layerTemplateName,
        LayerTemplateProperties.updatedLayerTemplateName,
        LayerTemplateProperties.industryMechanical,
        LayerTemplateProperties.updatedTemplateDescription
        );
    }

    [Then(@"the estimator validates the edited layer template")]
    public void ThenTheEstimatorValidatesTheEditedLayerTemplate()
    {
      LayerTemplatesAssertHelper(LayerTemplateProperties.updatedLayerTemplateName, LayerTemplateProperties.updatedIndustry, LayerTemplateProperties.updatedTemplateDescription);
    }

    [Then(@"the estimator deletes the updated layer template")]
    public void ThenTheEstimatorDeletesTheUpdatedLayerTemplate()
    {
      _layerTemplatesHelper.DeleteLayerTemplate(LayerTemplateProperties.updatedLayerTemplateName);
    }

    #endregion Scenario: Edit Layer Template

    #region Scenario: Delete Layer Template

    [When(@"the estimator deletes existing layer template")]
    public void WhenTheEstimatorDeletesExistingLayerTemplate()
    {
      _waitHelper.PowerNap("large");
      _layerTemplatesHelper.DeleteLayerTemplate(LayerTemplateProperties.layerTemplateName);
    }

    [Then(@"the estimator validates the list of layer templates")]
    public void ThenTheEstimatorValidatesTheListOfLayerTemplates()
    {
      Assert.Equal(0, _layerTemplatesPage.ReturnCountOfAllLayerTemplatesDisplayed());
    }

    #endregion Scenario: Delete Layer Template

    #region Scenario: Import Layer Template to the canvas

    [When(@"the estimator imports a layer template to the canvas")]
    public void WhenTheEstimatorImportsALayerTemplateToTheCanvas()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      CreateLayerTemplate();
      _waitHelper.PowerNap("large");
      _headerPage.ClickGoBackLink();
      _waitHelper.PowerNap("large");
      _canvasLayerHelper.ImportLayerTemplate(LayerTemplateProperties.layerTemplateName);
    }

    [Then(@"the estimator validates the imported layer template")]
    public void ThenTheEstimatorValidatesTheImportedLayerTemplate()
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(LayerTemplateProperties.layer1, _canvasLayerPage.ReturnTextFromLayerList(1));
      _waitHelper.PowerNap("large");
      Assert.Equal(LayerTemplateProperties.layer2, _canvasLayerPage.ReturnTextFromLayerList(2));
    }

    [Then(@"the estimator deletes the imported layer template")]
    public void ThenTheEstimatorDeletesTheImportedLayerTemplate()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _layerTemplatesPage.ClickLayerTemplatesLink();
      _layerTemplatesHelper.DeleteLayerTemplate(LayerTemplateProperties.layerTemplateName);
    }

    private void LayerTemplatesAssertHelper(string name, string industry, string description)
    {
      _layerTemplatesPage.ClickLayerTemplateListRow(name);
      _waitHelper.PowerNap("large");
      Assert.Equal(name, _layerTemplatesPage.ReturnTextLayerTemplateListRowName());
      Assert.Equal(industry, _layerTemplatesPage.ReturnTextLayerTemplateListRowIndustry());
      Assert.Equal(description, _layerTemplatesPage.ReturnTextLayerTemplateListRowDescription());
    }

    #endregion Scenario: Import Layer Template to the canvas
  }
}
