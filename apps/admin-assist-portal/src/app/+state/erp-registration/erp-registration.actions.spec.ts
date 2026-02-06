import * as ErpRegistrationActions from "./erp-registration.actions";

describe('Erp Registration Actions', () => { 
  it('should return load distributor erp registration action', () => {
    const action = new ErpRegistrationActions.LoadDistributorErpRegistration('fake-id');
    expect(action.type).toEqual('[ERP Registration] Load Distributor ERP Registration');
  });

  it('should return load distributor erp registration success action', () => {
    const action = new ErpRegistrationActions.LoadDistributorErpRegistrationSuccess(undefined);
    expect(action.type).toEqual('[ERP Registration] Load Distributor ERP Registration Success');
  });

  it('should return load distributor erp registration failure action', () => {
    const action = new ErpRegistrationActions.LoadDistributorErpRegistrationFailure(undefined);
    expect(action.type).toEqual('[ERP Registration] Load Distributor ERP Registration Failure');
  });

  it('should return load distributor erp registration notFound action', () => {
    const action = new ErpRegistrationActions.LoadDistributorErpRegistrationNotFound(undefined);
    expect(action.type).toEqual('[ERP Registration] Load Distributor ERP Registration Not Found');
  });
});