using MEP.automation.core.Helpers;
using MEP.automation.settings.Pages;
using Xunit;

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
      _layerTemplatesPage.SendKeysLayerTemplateNameField(layerTemplateName);
      _layerTemplatesPage.ClickIndustryDropdown();
      _layerTemplatesPage.ClickSpecificRecordIndustryDropdown(industry);
      _layerTemplatesPage.SendKeysDescriptionTextField(templateDescription);
      _layerTemplatesPage.ClickAddLayerButton();
      _layerTemplatesPage.SendKeysLayerTextField(layer1, 0);
      _layerTemplatesPage.ClickStyleDropdownIcon(1);
      _layerTemplatesPage.ClickSpecificRecordStyleDropdown(style1);
      _layerTemplatesPage.SendKeysLayerTextField(layer2, 1);
      _layerTemplatesPage.ClickStyleDropdownIcon(2);
      _layerTemplatesPage.ClickSpecificRecordStyleDropdown(style2);
      _layerTemplatesPage.ClickAddLayerButton();
      _layerTemplatesPage.SendKeysLayerTextField(layer2, 2);
      _layerTemplatesPage.ClickStyleDropdownIcon(3);
      _layerTemplatesPage.ClickSpecificRecordStyleDropdown(style2);
      _layerTemplatesPage.ClickSaveTemplateButton();
      Assert.Equal("Please enter a unique layer name", _layerTemplatesPage.ReturnTextErrorMessagesNewLayerTemplate(index: 0));
      _layerTemplatesPage.ClickDeleteLayerButton();
      _layerTemplatesPage.ClickSaveTemplateButton();
    }

    public void DeleteAllExistingLayerTemplates()
    {
      var layerTemplateCount = _layerTemplatesPage.ReturnCountOfAllLayerTemplatesDisplayed();

      for (int i = 0; i < layerTemplateCount; i++)
      {
        _layerTemplatesPage.ClickLayerTemplateListRow(0);
        _layerTemplatesPage.ClickDeleteLayerTemplateButton();
        _layerTemplatesPage.ClickConfirmDeleteLayerTemplateButton();
      }
    }

    public void DeleteLayerTemplate(string layerTemplateName)
    {
      _layerTemplatesPage.ClickLayerTemplateListRowByName(layerTemplateName);
      _layerTemplatesPage.ClickDeleteLayerTemplateButton();
      _layerTemplatesPage.ClickConfirmDeleteLayerTemplateButton();
      _layerTemplatesPage.WaitUntilNamedLayerTemplateInvisible(layerTemplateName);
    }

    public void DeleteLayerTemplateIfOneExists(string layerTemplateName)
    {
      var customLayerTemplateVisible = _layerTemplatesPage.WaitUntilNamedLayerTemplateVisible(layerTemplateName);

      if (customLayerTemplateVisible == true)
      {
        DeleteLayerTemplate(layerTemplateName);
      }

      if (customLayerTemplateVisible == false)
      {
      }
    }

    public void EditExistingLayerTemplate(string layerTemplateName, string updatedLayerTemplateName, string industry, string templateDescription)
    {
      _layerTemplatesPage.ClickLayerTemplateListRowByName(layerTemplateName);
      _layerTemplatesPage.ClickEditLayerTemplateTemplateButton();
      _layerTemplatesPage.SendKeysLayerTemplateNameField(updatedLayerTemplateName);
      _layerTemplatesPage.ClickIndustryDropdown();
      _layerTemplatesPage.ClickSpecificRecordIndustryDropdown(industry);
      _layerTemplatesPage.SendKeysDescriptionTextField(templateDescription);
      _layerTemplatesPage.ClickSaveTemplateButton();
    }

    public void ValidateEnterUniqueTemplateName(string layerTemplateName)
    {
      _layerTemplatesPage.ClickCreateNewLayerTemplateButton();
      _layerTemplatesPage.SendKeysLayerTemplateNameField(layerTemplateName);
      _layerTemplatesPage.ClickSaveTemplateButton();
      Assert.Equal("Please enter a unique template name", _layerTemplatesPage.ReturnTextErrorMessagesNewLayerTemplate(index: 0));
      Assert.Equal("Industry is required", _layerTemplatesPage.ReturnTextErrorMessagesNewLayerTemplate(index: 1));
      _layerTemplatesPage.ClickCancelCreateNewlayerTemplateButton();
    }
  }
}
