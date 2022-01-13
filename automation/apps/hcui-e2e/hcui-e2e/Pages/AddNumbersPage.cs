using System;
using System.Collections.Generic;
using System.Text;

namespace hcui_e2e.Pages
{
  public class AddNumbersPage
  {
    public int FirstNumber { get; set; }
    public int SecondNumber { get; set; }
    public int Result { get; set; }

    public void Calculate()
    {
      Result = FirstNumber + SecondNumber;
    }
  }
}
