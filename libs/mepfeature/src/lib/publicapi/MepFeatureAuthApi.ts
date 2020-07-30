
// JIRA ref HON-4415 this has been separated from the MepFeatureApi to avoid circular dependencies between MepFeature module and Persist in the MepFeatureService
export abstract class MepFeatureAuthApi {


  abstract logout();

}
