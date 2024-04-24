namespace liveCount_e2e.Helper
{
  internal class UnitOfMeasureUtils
  {
    /// <summary>
    /// Returns true if given unit of measure string is "Metric (centimeters, meters)", false if "Imperial (feet, inches)", throws exception otherwise.
    /// </summary>
    /// <param name="unitOfMeasure"></param>
    /// <returns></returns>
    /// <exception cref="System.Exception"></exception>
    public static bool IsMetric(string unitOfMeasure)
    {
      return unitOfMeasure switch
      {
        "Imperial (feet, inches)" => false,
        "Metric (centimeters, meters)" => true,
        _ => throw new System.Exception("Invalid UnitOfMeasure"),
      };
    }
  }
}
