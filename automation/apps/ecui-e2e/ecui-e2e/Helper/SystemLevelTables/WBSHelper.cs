using ecui_e2e.Helper.Common;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.SystemLevelTables;
using MEP.automation.core.Configuration;
using MEP.automation.core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using MEP.automation.core.Helpers;

namespace ecui_e2e.Helper.SystemLevelTables
{
  public class WBSHelper
  {
    private WBSCreationWizardPage _wbsCreationWizardPage;
    private SpinnerContainerPage _spinnerContainerPage;
    private WebDriverManager _webDriverManager;
    private RandomGeneratorHelper _randomGeneratorHelper;
    private WBSType _wbsType;
    private SystemLevelTablesMenuPage _systemLevelTablesMenuPage;
    public WBSHelper(WBSCreationWizardPage wbsCreationWizardPage, SpinnerContainerPage spinnerContainerPage, WebDriverManager webDriverManager, RandomGeneratorHelper randomGeneratorHelper, WBSType wbsType, SystemLevelTablesMenuPage systemLevelTablesMenuPage)
    {
      _wbsCreationWizardPage = wbsCreationWizardPage;
      _spinnerContainerPage = spinnerContainerPage;
      _webDriverManager = webDriverManager;
      _randomGeneratorHelper = randomGeneratorHelper;
      _wbsType = wbsType;
      _systemLevelTablesMenuPage = systemLevelTablesMenuPage;
    }

    public void ClickCreateButton()
    {
      _wbsCreationWizardPage.ClickCreateButton();
      _spinnerContainerPage.WaitForSpinnerToBeVisible();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }

    public List<string> GenerateRandomWBSLevelNames(int noOfHierarchyLevels)
    {
      List<string> randomWBSLevelNames = new List<string>();
      for (int i = 0; i < noOfHierarchyLevels; i++)
      {
        randomWBSLevelNames.Add(_randomGeneratorHelper.RandomString(5));
      }
      return randomWBSLevelNames;
    }

    public void CreateWBS(int noOfHierarchyLevels)
    {
      _wbsType.HeaderName = _randomGeneratorHelper.RandomString(5);
      _wbsType.HierarchyLevels = noOfHierarchyLevels;
      _wbsType.WBSTypeNames = GenerateRandomWBSLevelNames(noOfHierarchyLevels);
      _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/wbs/create");
      _wbsCreationWizardPage.EditWBSName(_wbsType.HeaderName);
      _wbsCreationWizardPage.ChangeTheNumberOfHierarchyLevelsAndPressTabKey(noOfHierarchyLevels);
      _wbsCreationWizardPage.EditHierarchyLevelNames(_wbsType.WBSTypeNames);
      ClickCreateButton();
    }

    public void ClickWBSRecordByIndex(int index)
    {
      _systemLevelTablesMenuPage.ClickWBSRecordByIndex(index);
      _spinnerContainerPage.WaitForSpinnerToBeVisible();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }
  }
}
