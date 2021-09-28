import {
  LoadEstimate,
  SelectPhysicalDrawing,
  EditEstimateStatus,
  FetchThumbNails,
  CreateEstimate,
  EditEstimate,
  EstimateSelected,
  EstimateDelete,
  DuplicateEstimate,
  LoadEstimates,
  ApiErrorEstimates,
  ClearSelectedEstimate,
  ChangeLaborSavingStatus,
  DeleteAllEstimatesForProject,
} from './estimates.actions';
import { Currency } from '@hcworkspace/utils-common';
import { Estimate, draft, LaborUnits, DuplicateEstimateViewModel } from '../models';
import { EstimatesFacade } from './estimates.facade';
import { EstimatesState, EstimatePartialState } from './estimates.reducer';
import { Region, DiscriminatorIndustry, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { Store } from '@ngrx/store';
import { TestBed } from '@angular/core/testing';
import { estimatesQuery } from './estimates.selectors';
import { of, EMPTY } from 'rxjs';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { ProjectStatus } from '@hcworkspace/hcui/projects/model';

describe('EstimatesFacade', () => {
  let facade: EstimatesFacade;
  let store: MockStore<EstimatePartialState>;

  const initialState: EstimatesState = {
    estimateList: [
      <Estimate>{
        id: 'estimateId',
        name: 'estname',
        isDeleted: false,
        measurementSystem: null,
        projectId: 'projectId',
        estimateid: 'estimateid',
        estimatorName: 'estimatorName',
        dueDate: null,
        createdDate: new Date(),
        laborUnits: LaborUnits.TrimbleLabor,
        priceUpdateAvailable: null,
        datePriceUpdateAvailable: new Date(),
        physicalDrawings: [],
        currency: null,
        mcaaLaborChosen: false,
        region: 'US',
        industry: 'Mechanical',
        status: draft,
        contentLanguage: 'en',
      },
    ],
    loaded: false,
    selectedId: null,
    selectedEstimateLoaded: false,
    estimateLaborChangeSaving: false,
    selectedPhysicalDrawingId: null,
    estimatesNavigationList: {},
    isSpinnerVisible: false,
    isActionResultSuccessfull: false,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        EstimatesFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });

    store = TestBed.inject(Store) as MockStore<EstimatePartialState>;
    facade = TestBed.inject(EstimatesFacade);
  });

  describe('estimateSetupUrlForEstimate$', () => {
    it('should provide the selected estimate, current estimate setup url from state', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getEstimateSetupNavigationUrl) {
          return of('/estimate-setup/test-link');
        }
        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.estimateSetupUrlForEstimate$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toBe('/estimate-setup/test-link');
    });
  });

  describe('selectedEstimateId$', () => {
    it('should provide the selected estimate id from state', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getSelectedId) {
          return of('selected-id');
        }
        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.selectedEstimateId$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toBe('selected-id');
    });
  });

  describe('selectedEstimateLabor$', () => {
    it('should provide the labor units for the selected estimate from state', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getCurrentLaborUnits) {
          return of(LaborUnits.TrimbleLabor);
        }

        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.selectedEstimateLabor$.subscribe((val) => {
        emits.push(val);
      });
      expect(emits[0]).toBe(LaborUnits.TrimbleLabor);
    });
  });

  describe('selectedEstimatePhysicalDrawings$', () => {
    it('should provide the selected estimate physical Drawings from state', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getSelectedEstimatePhysicalDrawings) {
          return of(['drawing1', 'drawing2']);
        }

        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.selectedEstimatePhysicalDrawings$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual(['drawing1', 'drawing2']);
    });
  });

  describe('selectedPhysicalDrawing$', () => {
    it('should provide the selected estimate physical Drawings from state', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getSelectedPhysicalDrawing) {
          return of(['drawing1']);
        }

        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.selectedPhysicalDrawing$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual(['drawing1']);
    });
  });

  describe('selectedEstimateWbsTreeList$', () => {
    it('should provide the selected estimate wbs tree list from state', () => {
      const wbsTreeList = <WorkBreakdownTree[]>[{
        color: 'red',
        id: 'treeId',
        name: 'WorkBreakdown'
      }];
      
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getWbsTreeList) {
          return of(wbsTreeList);
        }

        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.wbsTreeList$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual(wbsTreeList);
    });
  });

  describe('hasOrphanedEstimates$', () => {
    it('should provide the the hasOrphanedEstimate status from state', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getHasEstimatesWithoutAProject) {
          return of(true);
        }
        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.hasEstimatesWithoutAProject$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toBe(true);
    });
  });

  it('loadAll() should dispatch a LoadEstimates', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const isNewEstimatesFeatureEnabled = false;

    facade.loadAll(isNewEstimatesFeatureEnabled);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(LoadEstimates));
  });

  it('selectPhysicalDrawing should dispatch a selectPhysicalDrawing action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.selectPhysicalDrawing('estimate-id');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(SelectPhysicalDrawing));
  });

  it('LoadEstimate should dispatch a load estimate action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.loadEstimate('estimate-id');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(LoadEstimate));
  });

  it('allEstimates$ should return the list of estimates', () => {
    const estimate = <Estimate>{
      name: 'estimateName',
      id: 'estimateId',
      currency: Currency.USD,
      region: 'CA',
      industry: 'Electrical',
    };
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === estimatesQuery.getAllEstimates) {
        return of(<Estimate[]>[estimate]);
      }
      return EMPTY;
    });

    const subject = new EstimatesFacade(store);

    const emits = [];
    subject.allEstimates$.subscribe((val) => {
      emits.push(val);
    });

    expect(emits[0]).toEqual([estimate]);
  });

  it('currency$ should return the currency', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === estimatesQuery.getCurrency) {
        return of(Currency.USD);
      }
      return EMPTY;
    });

    const subject = new EstimatesFacade(store);

    const emits = [];
    subject.currency$.subscribe((val) => {
      emits.push(val);
    });

    expect(emits).toEqual([Currency.USD]);
  });

  it('currentStatus$ should return the status for the specified estimate id', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === estimatesQuery.getCurrentStatus) {
        return of('Draft');
      }
      return EMPTY;
    });

    const subject = new EstimatesFacade(store);
    const emits = [];

    subject.currentStatus$.subscribe((result) => {
      emits.push(result);
    });

    expect(emits[0]).toEqual('Draft');
  });

  it('estimatesForProjectStatus$ should return the status for the the estimates in a project', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === estimatesQuery.getEstimatesForProjectStatus) {
        return of(ProjectStatus.DeleteAllEstimatesForProjectFailed);
      }
      return EMPTY;
    });

    const subject = new EstimatesFacade(store);
    const emits = [];

    subject.estimatesForProjectStatus$.subscribe((result) => {
      emits.push(result);
    });

    expect(emits[0]).toEqual(ProjectStatus.DeleteAllEstimatesForProjectFailed);
  });


  it('editEstimateStatus should dispatch a EditEstimateStatus action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const featureScheduleItems = false;
    const isNewEstimatesFeatureEnabled = false;
    facade.editEstimateStatus(<any>{ id: 'estimateId' }, featureScheduleItems, isNewEstimatesFeatureEnabled);

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(EditEstimateStatus));
  });

  it('selectedEstimateRegion$ should return the region of the selected Estimate', () => {
    const region: Region = 'UK';
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === estimatesQuery.getRegion) {
        return of(region);
      }
      return EMPTY;
    });

    const subject = new EstimatesFacade(store);

    const emits = [];
    subject.selectedEstimateRegion$.subscribe((res) => {
      emits.push(res);
    });
    expect(emits[0]).toEqual(region);
  });

  it('selectedEstimateIndustry$ should return the industry of the selected Estimate', () => {
    const industry = DiscriminatorIndustry.Electrical;
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === estimatesQuery.getIndustry) {
        return of(industry);
      }
      return EMPTY;
    });

    const subject = new EstimatesFacade(store);

    const emits = [];
    subject.selectedEstimateIndustry$.subscribe((res) => {
      emits.push(res);
    });
    expect(emits[0]).toEqual(industry);
  });

  it('isSpinnerVisible$ should return the spinner visibility', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === estimatesQuery.getSpinnerState) {
        return of(false);
      }
      return EMPTY;
    });

    const subject = new EstimatesFacade(store);

    const emits = [];
    subject.isSpinnerVisible$.subscribe((val) => {
      emits.push(val);
    });

    expect(emits).toEqual([false]);
  });

  it('isActionResultSuccessfull$ should return the edit state', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === estimatesQuery.getActionResultState) {
        return of(false);
      }
      return EMPTY;
    });

    const subject = new EstimatesFacade(store);

    const emits = [];
    subject.isActionResultSuccessfull$.subscribe((val) => {
      emits.push(val);
    });

    expect(emits).toEqual([false]);
  });

  it('fetchThumbNails should dispatch a LoadEstimateFinalPricing action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.fetchThumbNails(['estimateId']);

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new FetchThumbNails(['estimateId']));
  });

  it('createEstimate should dispatch CreateEstimate action with isNewEstimatesFeatureEnabled default value(true)', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const featureScheduleItems = false;
    const isNewEstimatesFeatureEnabled = true;
    facade.createEstimate(<Estimate>{ id: '1' }, featureScheduleItems);

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(
      new CreateEstimate(<Estimate>{ id: '1' }, featureScheduleItems, isNewEstimatesFeatureEnabled)
    );
  });

  it('createEstimate should dispatch CreateEstimate action with featureScheduleItems and isNewEstimatesFeatureEnabled default value(true)', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const featureScheduleItems = true;
    const isNewEstimatesFeatureEnabled = true;
    facade.createEstimate(<Estimate>{ id: '1' });

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(
      new CreateEstimate(<Estimate>{ id: '1' }, featureScheduleItems, isNewEstimatesFeatureEnabled)
    );
  });

  it('editEstimate should dispatch EditEstimate action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const featureScheduleItems = false;
    const isNewEstimatesFeatureEnabled = false;
    facade.editEstimate(<Estimate>{ id: '1' }, featureScheduleItems, isNewEstimatesFeatureEnabled);

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new EditEstimate(<Estimate>{ id: '1' }, featureScheduleItems, isNewEstimatesFeatureEnabled));
  });

  it('editEstimate should dispatch EditEstimate action with featureScheduleItems and isNewEstimatesFeatureEnabled default value(true)', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const featureScheduleItems = true;
    const isNewEstimatesFeatureEnabled = true;
    facade.editEstimate(<Estimate>{ id: '1' });

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new EditEstimate(<Estimate>{ id: '1' }, featureScheduleItems, isNewEstimatesFeatureEnabled));
  });

  it('selectEstimate should dispatch a EstimateSelected action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.selectEstimate('1');

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new EstimateSelected('1'));
  });

  it('deleteEstimate should dispatch a EstimateDelete action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const isNewEstimatesFeatureEnabled = false;

    facade.deleteEstimate('1', isNewEstimatesFeatureEnabled);

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new EstimateDelete('1', isNewEstimatesFeatureEnabled));
  });

  it('default deleteEstimate should dispatch a EstimateDelete action with newEstimates ff on false', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const isNewEstimatesFeatureEnabled = false;

    facade.deleteEstimate('1');

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new EstimateDelete('1', isNewEstimatesFeatureEnabled));
  });

  it('duplicateEstimate should dispatch a DuplicateEstimate action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const isNewEstimatesFeatureEnabled = false;

    facade.duplicateEstimate(<DuplicateEstimateViewModel>{ originalId: '1' }, isNewEstimatesFeatureEnabled);

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(
      new DuplicateEstimate(<DuplicateEstimateViewModel>{ originalId: '1' }, isNewEstimatesFeatureEnabled)
    );
  });

  it('should set visible status of create estimate popup', () => {
    let emit;
    facade.estimateCreatePopupVisibleStatus$.subscribe((status) => (emit = status));

    facade.setEstimateCreatePopupVisibleStatus(true);

    expect(emit).toBeTruthy();
  });

  it('should set visible status of edit estimate popup', () => {
    let emit;
    facade.estimateEditPopupVisibleStatus$.subscribe((status) => (emit = status));

    facade.setEstimateEditPopupVisibleStatus(true);

    expect(emit).toBeTruthy();
  });

  it('should set visible status of duplicate estimate popup', () => {
    let emit;
    facade.estimateDuplicatePopupVisibleStatus$.subscribe((status) => (emit = status));

    facade.setEstimateDuplicatePopupVisibleStatus(true);

    expect(emit).toBeTruthy();
  });

  it('should set visible status of duplicate estimate popup', () => {
    let emit;
    facade.estimateDuplicateSpinnerVisibleStatus$.subscribe((status) => (emit = status));

    facade.setEstimateDuplicateSpinnerVisibleStatus(true);

    expect(emit).toBeTruthy();
  });

  it('raiseApiError should dispatch a ApiErrorEstimates action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.raiseApiError('error');

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new ApiErrorEstimates('error'));
  });

  it('changeLaborSavingStatus should dispatch a ChangeLaborSavingStatus action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.changeLaborSavingStatus(true);

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new ChangeLaborSavingStatus(true));
  });

  it('clearSelectedEstimate should dispatch a ClearSelectedEstimate action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.clearSelectedEstimate();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(new ClearSelectedEstimate());
  });

  it('deleteAllEstimatesForProject should dispatch a DeleteAllEstimatesForProject action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();    

    facade.deleteAllEstimatesForProject('proj_123');

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new DeleteAllEstimatesForProject('proj_123'));
  });
});
