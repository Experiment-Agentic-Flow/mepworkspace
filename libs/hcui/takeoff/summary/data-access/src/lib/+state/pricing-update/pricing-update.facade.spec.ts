import { Store } from '@ngrx/store';
import { PricingUpdateFacade } from './pricing-update.facade';
import { PricingUpdateState } from './pricing-update.reducer';
import * as PricingUpdateActions from './pricing-update.actions';
import { EMPTY } from 'rxjs';

describe('PricingUpdateFacade', () => {
  let storeStub: Store<PricingUpdateState>;

  beforeEach(() => {
    jest.resetAllMocks();
    storeStub = <any>{
      select() {
        return EMPTY;
      },
      selectSignal() {
        return EMPTY;
      },
      dispatch() {},
    };
  });

  it('createPricingUpdateConnection should dispatch a createPricingUpdateConnection action', () => {
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const subject = new PricingUpdateFacade(<any>storeStub);

    subject.createPricingUpdateConnection('pricingUpdateId');
    const action = dispatchSpy.mock.calls[0][0];

    expect(action).toEqual(
      PricingUpdateActions.createPricingUpdateConnection({
        pricingUpdateId: 'pricingUpdateId',
      })
    );
  });

  it('disconnectPricingUpdate should dispatch a disconnectPricingUpdate action', () => {
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const subject = new PricingUpdateFacade(<any>storeStub);

    subject.disconnectPricingUpdate('pricingUpdateId');
    const action = dispatchSpy.mock.calls[0][0];

    expect(action).toEqual(
      PricingUpdateActions.disconnectPricingUpdate({
        pricingUpdateId: 'pricingUpdateId',
      })
    );
  });

  it('applyPricingUpdates should dispatch a summary ApplyPricingUpdates action', () => {
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const subject = new PricingUpdateFacade(<any>storeStub);

    subject.applyPricingUpdates('pricingUpdateId', 'estimateId', false);
    const action = dispatchSpy.mock.calls[0][0];

    expect(action).toEqual(
      PricingUpdateActions.applyPricingUpdates({
        pricingUpdateId: 'pricingUpdateId',
        estimateId: 'estimateId',
        overwriteEstimatePrices: false,
      })
    );
  });
});
