import { TestBed } from '@angular/core/testing';

import * as ManageContractorsActions from './manage-contractors.actions';
import { ManageContractorsFacade } from './manage-contractors.facade';
import {
  ManageContractorsState,
} from './manage-contractors.reducer';
import { AssignPopupRequest, EditPopupRequest, UploadPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';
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

  describe('upload price file popup: ', () => {
    it('should dispatch an action to open upload popup', () => {
      const uploadPopupRequest = <UploadPopupRequest> {
        flag: true
      }

      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.openUploadPopUp(uploadPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ManageContractorsActions.openUploadPopUp({
          uploadPopupRequest
        })
      );
    });

    it('should dispatch an action to close upload popup', () => {
      const uploadPopupRequest = <UploadPopupRequest> {
        flag: false
      }

      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.closeUploadPopUp(uploadPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ManageContractorsActions.closeUploadPopUp({
          uploadPopupRequest
        })
      );
    })
  })

  describe('edit popup: ', () => {
    it('should dispatch an action to open edit popup', () => {
      const editPopupRequest = <EditPopupRequest> {
        flag: true
      }

      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.openEditPopUp(editPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ManageContractorsActions.openEditPopUp({
          editPopupRequest
        })
      );
    });

    it('should dispatch an action to close edit popup', () => {
      const editPopupRequest = <EditPopupRequest> {
        flag: false
      }

      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.closeEditPopUp(editPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ManageContractorsActions.closeEditPopUp({
          editPopupRequest
        })
      );
    })
  })
});
