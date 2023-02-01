// import { Action } from '@ngrx/store';

// import * as JobManagementActions from './job-management.actions';
// import { JobManagementEntity } from './job-management.models';
// import { JobManagementState, initialJobManagementState, jobManagementReducer } from './job-management.reducer';

// describe('JobManagement Reducer', () => {
//   const createJobManagementEntity = (id: string, name = ''): JobManagementEntity => ({
//     id,
//     name: name || `name-${id}`,
//   });

//   describe('valid JobManagement actions', () => {
//     it('loadJobManagementSuccess should return the list of known JobManagement', () => {
//       const jobManagement = [createJobManagementEntity('PRODUCT-AAA'), createJobManagementEntity('PRODUCT-zzz')];
//       const action = JobManagementActions.loadJobManagementSuccess({ jobManagement });

//       const result: JobManagementState = jobManagementReducer(initialJobManagementState, action);

//       expect(result.loaded).toBe(true);
//       expect(result.ids.length).toBe(2);
//     });
//   });

//   describe('unknown action', () => {
//     it('should return the previous state', () => {
//       const action = {} as Action;

//       const result = jobManagementReducer(initialJobManagementState, action);

//       expect(result).toBe(initialJobManagementState);
//     });
//   });
// });
