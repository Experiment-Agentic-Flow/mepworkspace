import { EstimateCreateModel } from './../create/create.model';
//import { Entity, JobState } from './jobs.reducer';
import {  JobState } from './jobs.reducer';
import { jobQuery } from './jobs.selectors';
 
describe('Job Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getJobId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createJob = (id: string, name = '', isDeleted: boolean,
    systemOfMeasurement: string,
    projectId: string,
    estimateid: string,
    estimatatorname: string,
    estimatatebegindate: Date,
    createdDate: Date,
    modifiedDate: Date
  ):EstimateCreateModel => ({
      // id,
      // name: name || `name-${id}`
      id, //uniqueid
      name,
      isDeleted,
      systemOfMeasurement,
      projectId,
      estimateid,
      estimatatorname,
      estimatatebegindate,
      createdDate,
      modifiedDate
    });
    storeState = {
      job: {
        list: [
          createJob('PRODUCT-AAA', '',false,'','','','',new Date(),new Date(),new Date()),
          createJob('PRODUCT-BBB', '',false,'','','','',new Date(),new Date(),new Date()),
          createJob('PRODUCT-CCC', '',false,'','','','',new Date(),new Date(),new Date()),
        ],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('JobEntity Selectors', () => {
    it('getAllJobEntity() should return the list of JobEntity', () => {
      const results = jobQuery.getAllJobs(storeState);
      const selId = getJobId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedJobEntity() should return the selected Entity', () => {
      const result = jobQuery.getSelectedJob(storeState);
      const selId = getJobId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = jobQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = jobQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
