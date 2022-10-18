import { ClearToken, Logout } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { clearState, localStorageSyncReducer, Storage} from './app.reducer';
import * as localStorage from 'ngrx-store-localstorage';


fdescribe('App Reducer', () => {
  describe('clearState', () => {
    it('should set the state to undefined if the actionType is CLEAR_TOKEN', () => {
      const reducer = (state, action) =>{
       expect(state).toBeUndefined();
      };

      const originalState = { test: {id: 1234} };
      const action = new ClearToken();
     
      const returnedMethod = clearState(reducer);
      returnedMethod(originalState,action);
    });
  });

  it('should not set the state to undefined if the actionType is not CLEAR_TOKEN', () => {
    const reducer = (state, action) =>{
     expect(state).toEqual({ test: {id: 1234} });
    };

    const originalState = { test: {id: 1234} };
    const action = new Logout();
   
    const returnedMethod = clearState(reducer);
    returnedMethod(originalState,action);
  });

  describe('localStorageSyncReducer', () => {
    it('should call rehydrateApplicationState if actionType is storage and payload has MEP_AUTHENTICATE_FEATURE_KEY', () => {
      const reducer = (state, action) =>{ };
      const rehydrateSpy = spyOn(localStorage, 'rehydrateApplicationState').and.returnValue({rehydrate: true});      

      const originalState = { test: 1234 };
      const action = new Storage('mepauthenticate');
     
      const returnedMethod = localStorageSyncReducer(reducer);
      const newState = returnedMethod(originalState,action);

      expect(rehydrateSpy).toHaveBeenCalled();
      expect(newState).toEqual({
        test: 1234,
        rehydrate: true 
      });
      

    });
  });

  it('should not set the state to undefined if the actionType is not CLEAR_TOKEN', () => {
    const reducer = (state, action) =>{
     expect(state).toEqual({ test: {id: 1234} });
    };

    const originalState = { test: {id: 1234} };
    const action = new Logout();
   
    const returnedMethod = clearState(reducer);
    returnedMethod(originalState,action);
  });
});
 

