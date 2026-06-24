// these are settings that the user manages through the EstimateInfo "Estimate" tab, but not including the name or creation/modification dates etc properties

export class EstimateInfoSectionJobEstimate {
  jobSize = 0;
  jobUnit = "";
  jobCode = "";
  jobDuration = "";
  estimatorName = "";
  estimateType = "";
  estimateStatus = "";
  bidStatus = "";
  startDate: Date;
  bidDueDate: Date;
}
