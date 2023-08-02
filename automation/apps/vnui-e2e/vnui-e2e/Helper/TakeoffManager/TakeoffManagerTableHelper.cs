using MEP.automation.core.Pages;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using vnui_e2e.Pages.TakeoffManager;

namespace vnui_e2e.Helper.TakeoffManager
{
  public class TakeoffManagerTableHelper
  {
    private Spinners _spinners;
    private TakeoffManagerTablePage _takeoffManagerTablePage;

    public TakeoffManagerTableHelper(Spinners spinners, TakeoffManagerTablePage takeoffManagerTablePage)
    {
      _spinners = spinners;
      _takeoffManagerTablePage = takeoffManagerTablePage;
    }

    public void DeleteItemFromTakeoffManagerTable(int index)
    {
      _takeoffManagerTablePage.ClickTakeoffItemRowByIndex(index);
      _takeoffManagerTablePage.WaitForDeleteIconToBeClickableAndVisible();
      _takeoffManagerTablePage.ClickDeleteButton();
      //   _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      //   _takeoffManagerTablePage.WaitForGreenToastMessageToBeInVisible();
    }
  }
}
