import { TestBed } from '@angular/core/testing';

import * as ManageContractorsActions from './manage-contractors.actions';
import { ManageContractorsFacade } from './manage-contractors.facade';
import {
  ManageContractorsState,
} from './manage-contractors.reducer';
import { AssignPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
interface TestSchema {
  manageContractors: ManageContractorsState;
}

describe('ManageContractorsFacade', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ManageContractorsFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('assign point of contact popup: ', () => {
    it('should dispatch an action to open assign popup', () => {
      const assignPopupRequest = <AssignPopupRequest> {
        flag: true
      };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(ManageContractorsFacade);
      subject.openAssignPopUp(assignPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ManageContractorsActions.openAssignPopUp({
          assignPopupRequest
        })
      );
    });

    it('should dispatch an action to close assign popup', () => {
      const assignPopupRequest = <AssignPopupRequest> {
        flag: false
      };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(ManageContractorsFacade);
      subject.closeAssignPopUp(assignPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ManageContractorsActions.closeAssignPopUp({
          assignPopupRequest
        })
      );
    });
  });


  describe('open assign popup: ', () => {
    it('should dispatch an action to open assign popup', () => {
      const assignPopupRequest = <AssignPopupRequest> {
        flag: true
      };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(ManageContractorsFacade);
      subject.openAssignPopUp(assignPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ManageContractorsActions.openAssignPopUp({
          assignPopupRequest
        })
      );
    });
  });


  describe('open assign popup: ', () => {
    it('should dispatch an action to open assign popup', () => {
      const assignPopupRequest = <AssignPopupRequest> {
        flag: true
      };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(ManageContractorsFacade);
      subject.openAssignPopUp(assignPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ManageContractorsActions.openAssignPopUp({
          assignPopupRequest
        })
      );
    });
  });


  describe('open assign popup: ', () => {
    it('should dispatch an action to open assign popup', () => {
      const assignPopupRequest = <AssignPopupRequest> {
        flag: true
      };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(ManageContractorsFacade);
      subject.openAssignPopUp(assignPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ManageContractorsActions.openAssignPopUp({
          assignPopupRequest
        })
      );
    });
  });
});
