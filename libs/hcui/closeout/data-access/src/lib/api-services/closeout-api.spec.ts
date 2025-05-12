import { TestBed } from '@angular/core/testing';
import { CloseoutApi } from './closeout-api';
import { CloseoutFacade } from '../+state/closeout.facade';
import { BehaviorSubject, of } from 'rxjs';
import { CloseoutState } from '../+state/closeout.reducer';
import { MockService } from 'ng-mocks';
import { LaborRateType } from '../models';

describe('CloseoutApi', () => {

  beforeEach(() => {
    // Create a spy object for the CloseoutFacade
    const mockCloseoutFacade = MockService(CloseoutFacade, {
      closeoutState$: new BehaviorSubject<CloseoutState>(null),
        loadedSub$: new BehaviorSubject<boolean>(false),
        loadedEquipment$: new BehaviorSubject<boolean>(false),
        loadedGeneralExpense$: new BehaviorSubject<boolean>(false),
        loadSubcontractors: jest.fn(),
        loadEquipment: jest.fn(),
        loadGeneralExpense: jest.fn()
    });


    TestBed.configureTestingModule({
      providers: [
        CloseoutApi,
        { provide: CloseoutFacade, useValue: mockCloseoutFacade }
      ]
    });
  });

  describe('Observable properties', () => {
    it('should expose closeoutState$ from the facade', (done) => {
      const facade = TestBed.inject(CloseoutFacade);

      const mockState: CloseoutState = <any>{
        equipment: {
            id: '1',
            estimateId: '123',
            equipmentList: [],
            equipmentInitialCost: 10000,
            equipmentTotalCost: 12000,
        },
        generalExpense: {
            id: '1',
            estimateId: '123',
            generalExpenseList: [],
            generalExpenseInitialCost: 5000,
            generalExpenseTotalCost: 6000,
        },
        labor: {
            id: '1',
            estimateId: '123',
            rateType: LaborRateType.Blended,
            crewItemList: [],
            indirectLaborCrewItemList: [],
            blended: null,
            crewCostPerHour: 0,
            directLaborTotalHours: 0,
            directLaborCostTotal: 0,
            indirectLaborCostTotal: 0,
            indirectLaborHoursTotal: 0,
            totalHours: 0,
            laborCostTotal: 0,
            directStarted: true,
            indirectStarted: false,
            breakdownStarted: true

        },
      };
      
      facade.closeoutState$ = of(mockState);
      
      const subject = TestBed.inject(CloseoutApi);
      subject.closeoutState$.subscribe(state => {
        expect(state).toBe(mockState);
        done();
      });
    });

    it('should expose loadedSub$ from the facade', (done) => {
      const facade = TestBed.inject(CloseoutFacade);

      facade.loadedSub$ = of(true);
      
      const subject = TestBed.inject(CloseoutApi);
      subject.loadedSub$.subscribe(loaded => {
        expect(loaded).toBe(true);
        done();
      });
    });

    it('should expose loadedEquipment$ from the facade', (done) => {
        const facade = TestBed.inject(CloseoutFacade);

        facade.loadedEquipment$ = of(true);
        
        const subject = TestBed.inject(CloseoutApi);
        subject.loadedEquipment$.subscribe(loaded => {
          expect(loaded).toBe(true);
          done();
        });
    });

    it('should expose loadedGeneralExpense$ from the facade', (done) => {
        const facade = TestBed.inject(CloseoutFacade);

        facade.loadedGeneralExpense$ = of(true);
        
        const subject = TestBed.inject(CloseoutApi);
        subject.loadedGeneralExpense$.subscribe(loaded => {
          expect(loaded).toBe(true);
          done();
        });
    });
  });

  describe('API methods', () => {
    it('should call loadSubcontractors on the facade', () => {
      const facade = TestBed.inject(CloseoutFacade);
      const subject = TestBed.inject(CloseoutApi);

      subject.loadSubcontractors();
      expect(facade.loadSubcontractors).toHaveBeenCalledTimes(1);
    });

    it('should call loadEquipment on the facade', () => {
      const facade = TestBed.inject(CloseoutFacade);
      const subject = TestBed.inject(CloseoutApi);
      
      subject.loadEquipment();
      expect(facade.loadEquipment).toHaveBeenCalledTimes(1);
    });

    it('should call loadGeneralExpense on the facade', () => {
        const facade = TestBed.inject(CloseoutFacade);
        const subject = TestBed.inject(CloseoutApi);
        
        subject.loadGeneralExpense();
        expect(facade.loadGeneralExpense).toHaveBeenCalledTimes(1);
    });
  });
});