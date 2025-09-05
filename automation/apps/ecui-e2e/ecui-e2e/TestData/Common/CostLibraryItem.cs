namespace ecui_e2e.TestData.Common
{
  public class CostLibraryItem
  {
    public string? Code { get; set; }
    public string? Description { get; set; }
    public string? PartNumber { get; set; }
    public string? CostType { get; set; }
    public string? TakeOffUnit { get; set; }
    public string? FormulaName { get; set; }
    public string? Taxable { get; set; }
    public Costs Costs { get; set; }
    public WorkBreakdownStructures WorkBreakdownStructures { get; set; }
    public MemoImage? MemoImage { get; set; }
  }
}
public class Costs
{
  public double Productivity { get; set; }
  public double Rate { get; set; }
}
public class WorkBreakdownStructures
{
  public string? Division { get; set; }
  public string? MajorDivision { get; set; }
  public string? MinorDivision { get; set; }
}
public class MemoImage
{
  public string? Memo { get; set; }
  public string Image { get; set; }
}

