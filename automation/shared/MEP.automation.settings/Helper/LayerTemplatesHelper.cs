using MEP.automation.core.Helpers;
using MEP.automation.settings.Pages;
using MEP.automation.settings.TestData;
using OpenQA.Selenium.DevTools.V127.CacheStorage;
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
      _layerTemplatesPage.ClickAddLayerButton();
      _layerTemplatesPage.SendKeysLayerTextField(layer2, 2);
      _layerTemplatesPage.ClickStyleDropdownIcon(3);
      _layerTemplatesPage.ClickSpecificRecordStyleDropdown(style2);
      _layerTemplatesPage.ClickSaveTemplateButton();
      Assert.Equal("Please enter a unique layer name", _layerTemplatesPage.ReturnTextErrorMessagesNewLayerTemplate(index: 0));
      _layerTemplatesPage.ClickDeleteLayerButton();
      _layerTemplatesPage.ClickSaveTemplateButton();
      _waitHelper.PowerNap("large");
    }

    public void DeleteAllExistingLayerTemplates()
    {
      var layerTemplateCount = _layerTemplatesPage.ReturnCountOfAllLayerTemplatesDisplayed();

      for (int i = 0; i < layerTemplateCount; i++)
      {
        _layerTemplatesPage.ClickLayerTemplateListRow(0);
        _layerTemplatesPage.ClickDeleteLayerTemplateButton();
        _layerTemplatesPage.ClickConfirmDeleteLayerTemplateButton();
        _waitHelper.PowerNap("large");
      }
    }

    public void DeleteLayerTemplate(string layerTemplateName)
    {
      _layerTemplatesPage.ClickLayerTemplateListRowByName(layerTemplateName);
      _layerTemplatesPage.ClickDeleteLayerTemplateButton();
      _layerTemplatesPage.ClickConfirmDeleteLayerTemplateButton();
      _waitHelper.PowerNap("large");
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
        _waitHelper.PowerNap("medium");
      }
    }

    public void EditExistingLayerTemplate(string layerTemplateName, string updatedLayerTemplateName, string industry, string templateDescription)
    {
      _waitHelper.PowerNap("large");
      _layerTemplatesPage.ClickLayerTemplateListRowByName(layerTemplateName);
      _waitHelper.PowerNap("xlarge");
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

    public void ValidateEnterUniqueTemplateName(string layerTemplateName)
    {
      _layerTemplatesPage.ClickCreateNewLayerTemplateButton();
      _waitHelper.PowerNap("large");
      _layerTemplatesPage.SendKeysLayerTemplateNameField(layerTemplateName);
      _layerTemplatesPage.ClickSaveTemplateButton();
      Assert.Equal("Please enter a unique template name", _layerTemplatesPage.ReturnTextErrorMessagesNewLayerTemplate(index: 0));
      Assert.Equal("Industry is required", _layerTemplatesPage.ReturnTextErrorMessagesNewLayerTemplate(index: 1));
      _layerTemplatesPage.ClickCancelCreateNewlayerTemplateButton();
    }
  }
}
