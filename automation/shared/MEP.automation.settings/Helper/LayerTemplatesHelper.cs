using MEP.automation.core.Helpers;
using MEP.automation.settings.Pages;

namespace MEP.automation.settings.Helper
{
  public class LayerTemplatesHelper
  {
    #region Private Variables

    private LayerTemplatesPage _layerTemplatesPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public LayerTemplatesHelper
      (
      LayerTemplatesPage layerTemplatesPage,
      WaitHelper waitHelper
      )
    {
      _layerTemplatesPage = layerTemplatesPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    public void CreateLayerTemplate(string layerTemplateName, string industry, string templateDescription, string layer1, string layer2, string style1, string style2)
    {
      _layerTemplatesPage.ClickCreateNewLayerTemplateButton();
      _waitHelper.PowerNap("large");
      _layerTemplatesPage.SendKeysLayerTemplateNameField(layerTemplateName);
      _layerTemplatesPage.ClickIndustryDropdown();
      _layerTemplatesPage.ClickSpecificRecordIndustryDropdown(industry);
      _waitHelper.PowerNap("large");
      _layerTemplatesPage.SendKeysDescriptionTextField(templateDescription);
      _layerTemplatesPage.ClickAddLayerButton();
      _layerTemplatesPage.SendKeysLayerTextField(layer1, 0);
      _layerTemplatesPage.ClickStyleDropdownIcon(1);
      _layerTemplatesPage.ClickSpecificRecordStyleDropdown(style1);
      _waitHelper.PowerNap("large");
      _layerTemplatesPage.SendKeysLayerTextField(layer2, 1);
      _layerTemplatesPage.ClickStyleDropdownIcon(2);
      _layerTemplatesPage.ClickSpecificRecordStyleDropdown(style2);
      _waitHelper.PowerNap("large");
      _layerTemplatesPage.ClickSaveTemplateButton();
      _waitHelper.PowerNap("large");
    }

    public void DeleteLayerTemplate(string layerTemplateName)
    {
      _layerTemplatesPage.ClickLayerTemplateListRow(layerTemplateName);
      _layerTemplatesPage.ClickDeleteLayerTemplateButton();
      _layerTemplatesPage.ClickConfirmDeleteLayerTemplateButton();
      _waitHelper.PowerNap("large");
    }

    public void DeleteLayerTemplateIfOneExistsThenCreate(string layerTemplateName, string industry, string templateDescription, string layer1, string layer2, string style1, string style2)
    {
      _layerTemplatesPage.ClickLayerTemplatesLink();

      var namedLayerTemplateVisible = _layerTemplatesPage.WaitUntilLayerTemplateListRowVisible(layerTemplateName);

      if (namedLayerTemplateVisible == true)
      {
        DeleteLayerTemplate(layerTemplateName);
        _waitHelper.PowerNap("medium");
        CreateLayerTemplate(layerTemplateName, industry, templateDescription, layer1, layer2, style1, style2);
      }
      if (namedLayerTemplateVisible == false)
      {
        CreateLayerTemplate(layerTemplateName, industry, templateDescription, layer1, layer2, style1, style2);
      }
    }

    public void EditExistingLayerTemplate(string layerTemplateName, string updatedLayerTemplateName, string industry, string templateDescription)
    {
      _waitHelper.PowerNap("medium");
      _layerTemplatesPage.ClickLayerTemplateListRow(layerTemplateName);
      _waitHelper.PowerNap("medium");
      _layerTemplatesPage.ClickEditLayerTemplateTemplateButton();
      _waitHelper.PowerNap("large");
      _layerTemplatesPage.SendKeysLayerTemplateNameField(updatedLayerTemplateName);
      _layerTemplatesPage.ClickIndustryDropdown();
      _layerTemplatesPage.ClickSpecificRecordIndustryDropdown(industry);
      _waitHelper.PowerNap("large");
      _layerTemplatesPage.SendKeysDescriptionTextField(templateDescription);
      _layerTemplatesPage.ClickSaveTemplateButton();
      _waitHelper.PowerNap("large");
    }
  }
}
