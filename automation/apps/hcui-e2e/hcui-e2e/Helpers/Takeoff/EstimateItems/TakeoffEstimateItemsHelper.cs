using hcui_e2e.Pages.ContentSearch;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace hcui_e2e.Helpers.Takeoff.EstimateItems
{
  public class TakeoffEstimateItemsHelper
  {
    private ContentSearchPage _contentSearchPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    public TakeoffEstimateItemsHelper(
        ContentSearchPage contentSearchPage, Spinners spinner,
       WaitHelper waitHelper
       )
    {
      _contentSearchPage = contentSearchPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }
  }
}
