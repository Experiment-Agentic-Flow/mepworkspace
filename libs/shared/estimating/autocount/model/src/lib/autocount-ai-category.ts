/** This enum should be a match with the DetectionCategory enum from server side:
 *  https://bitbucket.trimble.tools/projects/LIV/repos/trimble.pattern.console/browse/src/Trimble.Pattern.Inference.Client/Models/DetectionCategory.cs
 *  plus the OldAutomatedSearch category which is used for the old automated search (without auto detect category)
 */
export enum AutocountAICategory {
  Undefined = 'Undefined',
  ReceptacleRecognition = 'ReceptacleRecognition',
  SwitchRecognition = 'SwitchRecognition',
  OldAutomatedSearch = 'OldAutomatedSearch',
  UnsupportedClasses = 'UnsupportedClasses',
}
