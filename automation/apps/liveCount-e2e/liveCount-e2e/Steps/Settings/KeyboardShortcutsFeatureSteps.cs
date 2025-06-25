using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using MEP.automation.settings.Pages;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Settings
{
  [Binding]
  public class KeyboardShortcutsFeatureSteps
  {
    private CanvasAnnotationHelper _canvasAnnotatonHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private HeaderPage _headerPage;
    private KeyboardShortcutPage _keyboardShortcutPage;
    private KeyboardShortcutsHelper _keyboardShortcutsHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    public KeyboardShortcutsFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotatonHelper,
     CanvasSetupHelper canvasSetupHelper,
     HeaderPage headerPage,
     KeyboardShortcutPage keyboardShortcutPage,
     KeyboardShortcutsHelper keyboardShortcutsHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     WaitHelper waitHelper
     )
    {
      _canvasAnnotatonHelper = canvasAnnotatonHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _headerPage = headerPage;
      _keyboardShortcutPage = keyboardShortcutPage;
      _keyboardShortcutsHelper = keyboardShortcutsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    #region Data

    private static string[] customShortCuts = {
        "1", "2", "3", "4", "5", "6", "7", "8", "9",
        "a", "b", "c", "d", "e", "f", "g", "h",
        "i", "j", "k", "l", "m", "n", "o", "p", "q", "r", "s", "t", "u", "v", "w", "x"};

    private static string[] customShortCutsActual = {
        "1", "2", "3", "4", "5", "6", "7", "8", "9",
        "A", "B", "C", "D", "E", "F", "G", "H",
        "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X"};

    private static string[] customShortCutsCanvas = {
        "?", "2", "1", "e", "4", "3", "5", "f", "o",
        "b", "c", "d", "a", "7", "8", "9", "6",
        "g", "h", "i", "j", "k", "l", "m", "n", "p", "q", "r", "s", "t", "u", "v", "w", "x"};

    private static string[] defaultShortCutKeys = {
        "Alt + Shift + W", "Alt + Shift + P", "L", "C", "F", "A", "Alt + R", "Alt + C", "Alt + N", "Alt + A", "Alt + H", "Alt + F", "Control", "Shift", "G", "Space", "Control + Z",
        "Esc", "Pagedown", "Pageup", "Left", "Right", "F2", "Control + 0", "Shift + 1", "P",
        "S", "Control + C", "Control + V", "Control + A", "Shift + L", "Shift + S", "H"
    };

    #endregion Data

    [Given(@"the estimator verifies default keyboard shortcuts")]
    public void GivenTheEstimatorVerifiesDefaultKeyboardShortcuts()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _keyboardShortcutPage.ClickKeyboardShortcutsLink();
      _keyboardShortcutPage.WaitForKeyboardShortcutsTable();
      _keyboardShortcutPage.ClickResetToDefaultsButton();
      _keyboardShortcutPage.ClickSaveButton();
      _waitHelper.PowerNap("large");
      Assert.Equal(defaultShortCutKeys, _keyboardShortcutsHelper.ReturnTextOfAllSettingsKeyboardShortCuts());
    }

    [Then(@"the estimator sets the shortcut keys to default")]
    public void ThenTheEstimatorSetsTheShortcutKeysToDefault()
    {
      _waitHelper.PowerNap();
      _keyboardShortcutPage.ClickResetToDefaultsButton();
      _keyboardShortcutPage.ClickSaveButton();
      _waitHelper.PowerNap("large");
      Assert.Equal(defaultShortCutKeys, _keyboardShortcutsHelper.ReturnTextOfAllSettingsKeyboardShortCuts());
    }

    [Then(@"the estimator verifies duplicate keyboard shortcuts are restricted")]
    public void ThenTheEstimatorVerifiesDuplicateKeyboardShortcutsAreRestricted()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _keyboardShortcutPage.ClickKeyboardShortcutsLink();
      _keyboardShortcutPage.WaitForKeyboardShortcutsTable();
      _waitHelper.PowerNap();
      _keyboardShortcutPage.ClickKeyboardShortcutsTextField(0);
      _keyboardShortcutPage.SendKeysKeyboardShortcutsTextField("a", 0);
      Assert.Equal("Shortcut is already assigned", _keyboardShortcutPage.ReturnTextKeyboardShortcutsDuplicateName());
    }

    [When(@"the estimator sets custom keyboard shortcuts")]
    public void WhenTheEstimatorSetsCustomKeyboardShortcuts()
    {
      _keyboardShortcutsHelper.DefineAllCustomShortcuts(customShortCuts);
      Assert.Equal(customShortCutsActual, _keyboardShortcutsHelper.ReturnTextOfAllSettingsKeyboardShortCuts());
    }

    [When(@"the estimator verifies the canvas custom keyboard shortcut list")]
    public void WhenTheEstimatorVerifiesTheCanvasCustomKeyboardShortcutList()
    {
      _headerPage.ClickGoBackLink();
      _waitHelper.PowerNap("medium");
      _canvasAnnotatonHelper.LaunchCanvasKeyboardShortCutList();
      // Equality assert with HashSet to ignore order
      // source of info : https://xunit.net/docs/hash-sets-vs-linear-containers
      Assert.Equal(customShortCutsCanvas.ToHashSet(), _keyboardShortcutsHelper.ReturnTextOfAllCanvasKeyboardShortCuts().ToHashSet());
    }
  }
}
