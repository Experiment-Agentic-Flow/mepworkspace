import { EstimateCreateModel } from './../create/create.model';
import { JobLoaded } from './jobs.actions';
import {
  JobState,
 // Entity,
  initialState,
  jobsReducer
} from './jobs.reducer';
 

describe('Job Reducer', () => {
  const getJobId = it => it['id'];
  let createJob;

  // beforeEach(() => {
  //   createJob = (id: string, name = ''): EstimateCreateModel => ({
  //     id,
  //     name: name || `name-${id}`
  //   });
  // });

  describe('valid Job actions ', () => {
    it('should return set the list of known Job', () => {
      const jobs = [
        createJob('PRODUCT-AAA'),
        createJob('PRODUCT-zzz')
      ];
      const action = new JobLoaded(jobs);
      const result: JobState = jobsReducer(initialState, action);
      const selId: string = getJobId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = jobsReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
