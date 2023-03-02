import { JobTransformationModel } from "./job-transform-model";

export interface JobTransformDialog {
    name: string;
    flag: boolean;
    jobTransformData: JobTransformationModel[];
  }