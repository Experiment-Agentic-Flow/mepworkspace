import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as QuantityTakeoffItemDetailsAction from './quantity-takeoff-item-detail.actions';
import { QuantityTakeoffItemDetailsFacade } from './quantity-takeoff-item-detail.facade';
import * as QuantityTakeoffItemDetailsSelector from './quantity-takeoff-item-detail.selectors';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('QuantityTakeoffItemDetailsFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [QuantityTakeoffItemDetailsFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('quantityTakeoffItemDetails$', () => {
    it('should provide the quantity takeoff item details in state', () => {
      const expectedItemDetails = {itemDescription: 'item 1', itemType: QuantityTakeoffItemType.Manual};
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffItemDetailsSelector.getQuantityTakeoffItemDetails, expectedItemDetails);

      const subject = TestBed.inject(QuantityTakeoffItemDetailsFacade);
      let actualItemDetails;
      subject.quantityTakeoffItemDetails$.subscribe((itemDetails) => (actualItemDetails = itemDetails));

      expect(actualItemDetails).toEqual(expectedItemDetails);
    });
  });

  describe('updatedTakeoffItemDescription$', () => {
    it('should provide the update quantity takeoff item description in state', () => {
      const expectedItemDesc = "Item 1";
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffItemDetailsSelector.getItemDescription, expectedItemDesc);

      const subject = TestBed.inject(QuantityTakeoffItemDetailsFacade);
      let actualItemDesc;
      subject.takeoffItemDescription$.subscribe((desc) => (actualItemDesc = desc));

      expect(actualItemDesc).toEqual(expectedItemDesc);
    });
  });

  describe('isItemDescriptionUniqueError$', () => {
    it('should provide the quantity takeoff item details in state', () => {
      const expectedResult = true;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffItemDetailsSelector.getIsItemDescriptionUniqueError, expectedResult);

      const subject = TestBed.inject(QuantityTakeoffItemDetailsFacade);
      let actualResult;
      subject.isItemDescriptionUniqueError$.subscribe((result) => (actualResult = result));

      expect(actualResult).toEqual(expectedResult);
    });
  });

  describe('descriptionUpdated', () => {
    it('should dispatch the description updated action containing the description', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemDetailsFacade);
      subject.descriptionUpdated('new');

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffItemDetailsAction.quantityTakeoffItemDescriptionUpdated({ value: 'new' }));
    });
  });

  describe('itemTypeUpdated', () => {
    it('should dispatch the itemType updated action containing the item type', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemDetailsFacade);
      subject.itemTypeUpdated(QuantityTakeoffItemType.Manual);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffItemDetailsAction.quantityTakeoffItemTypeUpdated({ value: QuantityTakeoffItemType.Manual }));
    });

  });
  
  describe('setIsItemDescriptionUniqueError', () => {
    it('should dispatch action to set item decsription unique error', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemDetailsFacade);
      subject.setIsItemDescriptionUniqueError(true);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffItemDetailsAction.setIsItemDescriptionUniqueError({ isError: true }));
    });
  });  
  
  describe('clearItemDetails', () => {
    it('should dispatch a clearItemDetails action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemDetailsFacade);
      subject.clearItemDetails();

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(QuantityTakeoffItemDetailsAction.clearItemDetails());
    });
  });
});
