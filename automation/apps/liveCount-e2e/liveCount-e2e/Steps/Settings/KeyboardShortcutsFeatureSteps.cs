using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.settings.Helper;
using MEP.automation.settings.Pages;
using MEP.automation.settings.TestData;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;
using liveCount_e2e.Pages.Header;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;

namespace liveCount_e2e.Steps.Settings
{
  [Binding]
  public class KeyboardShortcutsFeatureSteps
  {
    private CanvasAnnotationHelper _canvasAnnotatonHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private HeaderPage _headerPage;
    private KeyboardShortcutPage _keyboardShortcutPage;
    private KeyboardShortcutsHelper _keyboardShortcutsHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private SettingsStylesPage _settingsStylesPage;
    private WaitHelper _waitHelper;

    //Data
    private CustomStyleProperties customStyleProperties = JsonConvert.DeserializeObject<List<CustomStyleProperties>>(File.ReadAllText(@"TestData/CustomStyleProperties.json"))[0];

    public KeyboardShortcutsFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotatonHelper,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     HeaderPage headerPage,
     KeyboardShortcutPage keyboardShortcutPage,
     KeyboardShortcutsHelper keyboardShortcutsHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     SettingsStylesPage settingsStylesPage,
     SettingsStyleHelper settingsStyleHelper,
     WaitHelper waitHelper
     )
    {
      _canvasAnnotatonHelper = canvasAnnotatonHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _headerPage = headerPage;
      _keyboardShortcutPage = keyboardShortcutPage;
      _keyboardShortcutsHelper = keyboardShortcutsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStylesPage = settingsStylesPage;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;
    }

    [Then(@"the estimator and set the shortcuts to default")]
    public void ThenTheEstimatorAndSetTheShortcutsToDefault()
    {
    }

    [Then(@"the estimator sets custom keyboard shortcuts")]
    public void ThenTheEstimatorSetsCustomKeyboardShortcuts()
    {
      string[] customShortCuts = {
        "1", "2", "3", "4", "5", "6", "7", "8", "9",
        "a", "b", "c", "d", "e", "f", "g", "h",
        "i", "j", "k", "l", "m", "n", "o"};
      _keyboardShortcutsHelper.DefineAllCustomShortcuts(customShortCuts);
      Assert.Equal(customShortCuts, _keyboardShortcutsHelper.ReturnTextOfAllSettingsKeyboardShortCuts());
    }

    [Then(@"the estimator verifies the canvas custom keyboard shortcut list")]
    public void ThenTheEstimatorVerifiesTheCanvasCustomKeyboardShortcutList()
    {
      string[] customShortCuts = {
        "?", "4", "3", "5", "f", "o", "2", "1", "e",
        "b", "c", "d", "a", "7", "8", "9", "6",
        "g", "h", "i", "j", "k", "l", "m", "n"};

      _headerPage.ClickGoBackLink();
      _waitHelper.PowerNap("medium");
      _canvasAnnotatonHelper.LaunchCanvasKeyboardShortCutList();
      Assert.Equal(customShortCuts, _keyboardShortcutsHelper.ReturnTextOfAllCanvasKeyboardShortCuts());
    }

    [Then(@"the verifies duplicate keyboard shortcuts are restricted")]
    public void ThenTheVerifiesDuplicateKeyboardShortcutsAreRestricted()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _keyboardShortcutPage.ClickKeyboardShortcutsLink();
      _keyboardShortcutPage.WaitForKeyboardShortcutsGrid();
      _waitHelper.PowerNap();
    }

    [When(@"the estimator verifies default keyboard shortcuts")]
    public void WhenTheEstimatorVerifiesDefaultKeyboardShortcuts()
    {
      string[] defaultShortCutKeys = {
        "p", "s", "c", "l", "a", "f", "g", "Shift", "Control",
        "Controlz", "Escape", "Controlc", "Controlv", "Control0", "h", "Controla", "pagedown",
        "pageup", "left", "right", "Shiftl", "Shifts", "space", "f2"};

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _keyboardShortcutPage.ClickKeyboardShortcutsLink();
      _keyboardShortcutPage.WaitForKeyboardShortcutsGrid();
      _waitHelper.PowerNap();
      Assert.Equal(defaultShortCutKeys, _keyboardShortcutsHelper.ReturnTextOfAllSettingsKeyboardShortCuts());
    }
  }
}
