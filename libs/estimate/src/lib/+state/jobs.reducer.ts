import { EstimateCreateModel } from './../create/create.model';
import { JobAction, JobActionTypes } from './jobs.actions';
 
/**
 * Interface for the 'JobEntity' data used in
 *  - JobEntityState, and
 *  - jobEntityReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
// export interface Entity {
//   // estimateid: string;
//   // estimatatorname: string;
//   // estimatatebegindate: Date;
//   // estimateuom: string;
//   id: string; //uniqueid
//   name: string;
//   isDeleted: boolean;
//   systemOfMeasurement: string;
//   projectId: string;
//   estimateid: string;
//   estimatatorname: string;
//   estimatatebegindate: string;
// }

export interface JobState {
  list: EstimateCreateModel[]; // list of JobEntity; analogous to a sql normalized table
  selectedId?: string | number; // which JobEntity record has been selected
  loaded: boolean; // has the JobEntity list been loaded
  error?: any; // last none error (if any)
}

export const initialState: JobState = {
  list: [],
  loaded: false
};

export function jobsReducer(
  state: JobState = initialState,
  action: JobAction
): JobState {
  switch (action.type) {
    case JobActionTypes.LoadJob: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }
    case JobActionTypes.JobLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }
  }
  return state;
}
