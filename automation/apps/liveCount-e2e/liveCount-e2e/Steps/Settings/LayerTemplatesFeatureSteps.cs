using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.core.Helpers;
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
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     LayerTemplatesHelper layerTemplatesHelper,
     LayerTemplatesPage layerTemplatesPage,
     WaitHelper waitHelper
     )
    {
      _layerTemplatesHelper = layerTemplatesHelper;
      _layerTemplatesPage = layerTemplatesPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator deletes the layer template")]
    public void ThenTheEstimatorDeletesTheLayerTemplate()
    {
      _layerTemplatesHelper.DeleteLayerTemplate(LayerTemplateProperties.layerTemplateName);
    }

    [Then(@"the estimator deletes the updated layer template")]
    public void ThenTheEstimatorDeletesTheUpdatedLayerTemplate()
    {
      _layerTemplatesHelper.DeleteLayerTemplate(LayerTemplateProperties.updatedLayerTemplateName);
    }

    [Then(@"the estimator validates the created layer template")]
    public void ThenTheEstimatorValidatesTheCreatedLayerTemplate()
    {
      LayerTemplatesAssertHelper(LayerTemplateProperties.layerTemplateName, LayerTemplateProperties.industryElectrical, LayerTemplateProperties.templateDescription);
    }

    [Then(@"the estimator validates the edited layer template")]
    public void ThenTheEstimatorValidatesTheEditedLayerTemplate()
    {
      LayerTemplatesAssertHelper(LayerTemplateProperties.updatedLayerTemplateName, LayerTemplateProperties.updatedIndustry, LayerTemplateProperties.updatedTemplateDescription);
    }

    [Then(@"the estimator validates the list of layer templates")]
    public void ThenTheEstimatorValidatesTheListOfLayerTemplates()
    {
      Assert.Equal(0, _layerTemplatesPage.ReturnCountOfAllLayerTemplatesDisplayed());
    }

    [When(@"the estimator creates a new layer template")]
    public void WhenTheEstimatorCreatesANewLayerTemplate()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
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

    [When(@"the estimator deletes existing layer template")]
    public void WhenTheEstimatorDeletesExistingLayerTemplate()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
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
      _waitHelper.PowerNap("large");
      _layerTemplatesHelper.DeleteLayerTemplate(LayerTemplateProperties.layerTemplateName);
    }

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

    private void LayerTemplatesAssertHelper(string name, string industry, string description)
    {
      _layerTemplatesPage.ClickLayerTemplateListRow(name);
      _waitHelper.PowerNap("large");
      Assert.Equal(name, _layerTemplatesPage.ReturnTextLayerTemplateListRowName());
      Assert.Equal(industry, _layerTemplatesPage.ReturnTextLayerTemplateListRowIndustry());
      Assert.Equal(description, _layerTemplatesPage.ReturnTextLayerTemplateListRowDescription());
    }
  }
}
