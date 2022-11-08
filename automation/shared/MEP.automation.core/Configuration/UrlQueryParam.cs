// --------------------------------------------------------------------------------------------------------------------
// <copyright file="UrlQueryParam.cs" company="Trimble Inc.">
//   Copyright (c) Trimble Inc.. All rights reserved.
// </copyright>
// --------------------------------------------------------------------------------------------------------------------

namespace MEP.automation.core.Configuration
{
  /// <summary>
  /// Class for storing a url query parameter name value pair
  /// </summary>
  public class UrlQueryParam
  {
    /// <summary>
    /// The name of the parameter
    /// </summary>
    public string Name { get; set; }
    /// <summary>
    /// The value of the parameter
    /// </summary>
    public string Value { get; set; }
  }
}
