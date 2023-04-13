import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { StoreModule, Store } from '@ngrx/store';
import { CrossReferencePopUp, ImportCrossReferencePopup, PriceRequestDetails } from '@hcworkspace/sxui/job-analysis/model';
import { JobAnalysisFacade, JobAnalysisState } from '@hcworkspace/sxui/job-analysis/data-access';
import * as JobAnalysisActions from './job-analysis.actions';
import * as JobAnalysisSelectors from './job-analysis.selectors';
import { EMPTY, of } from 'rxjs';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

describe('JobAnalysisFacade', () => {
  const crossReferenceMockData = {
    qty: 2314,
    reqUpc: 119,
    reqManufacturer: "Industry-1",
    reqManufacturerCatalogCode: "ABCD",
    alt: 100,
    resUpc: 12345,
    resManufacturer: "ArlingtonIndustries",
    resManufacturerCatalogCode: "SG38",
    description: "1/8 Saddle Grip",
    price: "$54.84",
    uom: "M",
    matchStatus: "Main Price",
    responseStatus: "Alternate Match"
  } as PriceRequestDetails;
  let store: MockStore<JobAnalysisState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [JobAnalysisFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('cross reference popup: ', () => {
    it('should dispatch an action to open cross reference popup', () => {
      const crossReferencePopUp = <CrossReferencePopUp>{
        flag: true
      }
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(JobAnalysisFacade);
      subject.openCrossReferencePopUp(crossReferencePopUp);
      expect(storeMock.dispatch).toHaveBeenCalledWith(
        JobAnalysisActions.openCrossReferencePopUp({
          crossReferencePopUp
        })
      );
    });

    it('should dispatch an action to close cross reference popup', () => {
      const crossReferencePopUp = <CrossReferencePopUp>{
        flag: false
      }
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(JobAnalysisFacade);
      subject.closeCrossReferencePopUp(crossReferencePopUp);
      expect(storeMock.dispatch).toHaveBeenCalledWith(
        JobAnalysisActions.closeCrossReferencePopUp({
          crossReferencePopUp
        })
      );
    })
  })

  describe('import cross reference popup: ', () => {
    it('should dispatch an action to open import cross reference popup', () => {
      const importCrossReferencePopUp = <ImportCrossReferencePopup>{
        flag: true,
        data: null
      }
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(JobAnalysisFacade);
      subject.openImportCrossReferenceFilePopUp(importCrossReferencePopUp);
      expect(storeMock.dispatch).toHaveBeenCalledWith(
        JobAnalysisActions.openImportCrossReferencePopUp({
          importCrossReferencePopUp
        })
      );
    });

    it('should dispatch an action to close import cross reference popup', () => {
      const importCrossReferencePopUp = <ImportCrossReferencePopup>{
        flag: false,
        data: null
      }
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(JobAnalysisFacade);
      subject.closeImportCrossReferenceFilePopUp(importCrossReferencePopUp);
      expect(storeMock.dispatch).toHaveBeenCalledWith(
        JobAnalysisActions.closeImportCrossReferencePopUp({
          importCrossReferencePopUp
        })
      );
    })
  })

  describe('crossReferencePopupData$', () => {
    it('should return cross reference popup data', () => {
      const store = TestBed.inject(Store);
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === JobAnalysisSelectors.getCrossReferenceData) {
          return of(crossReferenceMockData);
        }
        return EMPTY;
      });
      const subject = TestBed.inject(JobAnalysisFacade);
      const emits = [];
      subject.crossReferencePopUpData$.subscribe((data) => emits.push(data));
      expect(emits[0]).toEqual(crossReferenceMockData);
    });
  });
});
