import { Store } from '@ngrx/store';
import { ManufacturerPriceUpdateFacade } from './manufacturer-price-update.facade';
import { ManufacturerPriceUpdateState } from './manufacturer-price-update.reducer';
import * as ManufacturerPriceUpdateActions from './manufacturer-price-update.actions';
import { EMPTY } from 'rxjs';

describe('ManufacturerPriceUpdateFacade', () => {
  let storeStub: Store<ManufacturerPriceUpdateState>;

  beforeEach(() => {
    storeStub = <any>{
      select(selector: any) {
        return EMPTY;
      },
      dispatch(action: any) {},
    };
  });

  it('createManufacturerPriceUpdateConnection should dispatch a createManufacturerPriceUpdateConnection action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const subject = new ManufacturerPriceUpdateFacade(<any>storeStub);

    subject.createManufacturerPriceUpdateConnection('manufacturerPriceUpdateId');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(
      ManufacturerPriceUpdateActions.createManufacturerPriceUpdateConnection({
        manufacturerPriceUpdateId: 'manufacturerPriceUpdateId',
      })
    );
  });

  it('disconnectManufacturerPriceUpdate should dispatch a disconnectManufacturerPriceUpdate action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const subject = new ManufacturerPriceUpdateFacade(<any>storeStub);

    subject.disconnectManufacturerPriceUpdate('manufacturerPriceUpdateId');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(
      ManufacturerPriceUpdateActions.disconnectManufacturerPriceUpdate({
        manufacturerPriceUpdateId: 'manufacturerPriceUpdateId',
      })
    );
  });

  [true, false].forEach((acceptMockPriceUpdates) => {
    it('manufacturerPricingUpdate should dispatch a summary ManufacturerPricingUpdate action', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

      const subject = new ManufacturerPriceUpdateFacade(<any>storeStub);

      subject.manufacturerPricingUpdate('groupId', 'estimateId', acceptMockPriceUpdates);
      const action = dispatchSpy.calls.first().args[0];

      expect(action).toEqual(
        ManufacturerPriceUpdateActions.manufacturerPricingUpdate({
          groupId: 'groupId',
          estimateId: 'estimateId',
          acceptMockPriceUpdates,
        })
      );
    });
  });

  it('applyManufacturerPriceUpdates should dispatch a summary ApplyManufacturerPriceUpdates action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const subject = new ManufacturerPriceUpdateFacade(<any>storeStub);

    subject.applyManufacturerPriceUpdates('groupId', 'estimateId', 'requestId');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(
      ManufacturerPriceUpdateActions.applyManufacturerPriceUpdates({
        groupId: 'groupId',
        estimateId: 'estimateId',
        requestId: 'requestId',
      })
    );
  });
});
