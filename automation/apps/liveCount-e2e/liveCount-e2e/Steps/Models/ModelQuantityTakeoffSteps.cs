using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Models;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.quantityTakeoff.Configs;
using MEP.automation.quantityTakeoff.Models;
using MEP.automation.quantityTakeoff.Pages;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e
{
  [Binding]
  public class ModelQuantityTakeoffSteps
  {
    private ModelsHelper _modelsSetupHelper;
    private ModelsPage _modelsPage;
    private WaitHelper _waitHelper;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private TakeoffItemDto _takeoffItemDataProvided;
    private Spinners _spinners;
    private int Count = 4;
    private string ActualValueReturnedFromItemQtyCell;
    private string ActualValueReturnedFromElementQtyCell;
    private string EditedValueReturnedFromElementQtyCell;
    private string cleanedInput;
    private string UndoValueReturnedFromElementQtyCell;

    public ModelQuantityTakeoffSteps(
          ModelsHelper modelsSetupHelper,
          ModelsPage modelsPage,
          WaitHelper waitHelper,
          TakeoffManagerTablePage takeoffManagerTablePage,
          TakeoffItemDto takeoffItemDataProvided,
           Spinners spinners)
    {
      _modelsSetupHelper = modelsSetupHelper;
      _modelsPage = modelsPage;
      _waitHelper = waitHelper;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _takeoffItemDataProvided = takeoffItemDataProvided;
      _spinners = spinners;
    }

    
  }
}
