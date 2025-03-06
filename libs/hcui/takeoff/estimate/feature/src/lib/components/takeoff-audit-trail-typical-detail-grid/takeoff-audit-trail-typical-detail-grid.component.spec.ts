import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffAuditTrailTypicalDetailGridComponent } from './takeoff-audit-trail-typical-detail-grid.component';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TakeoffAuditTrailTypicalDetailGridConfig } from './configuration/takeoff-audit-trail-typical-detail-grid.config';

describe('TakeoffAuditTrailTypicalDetailGridComponent ', () => {
  let component: TakeoffAuditTrailTypicalDetailGridComponent ;
  let fixture: ComponentFixture<TakeoffAuditTrailTypicalDetailGridComponent>;
  const estimateTakeoffFacade = MockService(EstimateTakeoffFacade, {
    auditTrailExpandedRowDetails$: EMPTY,
  });

  const takeoffAuditTrailTypicalDetailGridConfig = MockService(TakeoffAuditTrailTypicalDetailGridConfig);


  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        TakeoffAuditTrailTypicalDetailGridComponent,
        MockComponent(MEPGridComponent),
       ],
      providers: [
        { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacade },
        { provide: TakeoffAuditTrailTypicalDetailGridConfig, useValue: takeoffAuditTrailTypicalDetailGridConfig },
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(TakeoffAuditTrailTypicalDetailGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    describe('auditTrailExpandedRowDetails$', () => {
      it(`should set the datasource to the value emited from auditTrailExpandedRowDetails$ and call refreshGrid,
        if the rowUpdated flag is set to false and the assembly line item is in the list, 
        and the dataLoaded flag is false and gridoptions is not null`, () => {
        const auditTrailExpandedRowDetails = <any>[
          {
            lineItemId : '123456',
            lineItems: [{ id: '2' }],
            rowUpdated: false,
          },
        ];
        
        initComponent();
        component.refreshGrid = jest.fn();
        component.dataLoaded = false;
        component.typicalLineItemId = '123456';
        component.gridOptions = { columns: [], width: 100, height: 100 };
        jest.spyOn(component, 'refreshGrid');
        jest.spyOn(estimateTakeoffFacade, 'getTypicalLineItemsDetails');
        estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(auditTrailExpandedRowDetails);
        fixture.detectChanges();

        component.ngOnInit();
  
        expect(component.gridOptions.dataSource).toEqual([{ id: '2' }]);
        expect(component.refreshGrid).toHaveBeenCalled();
        expect(estimateTakeoffFacade.getTypicalLineItemsDetails).not.toHaveBeenCalled();
      });
     
      it(`should not set the datasource to the value emited from auditTrailExpandedRowDetails$ 
        observable and reload the data if from the service if the rowUpdated flag is true `, () => {
          const auditTrailExpandedRowDetails = <any>[
            {
              lineItemId : '123456',
              lineItems: [{ id: '2' }],
              rowUpdated: true,
            },
          ];
          
          initComponent();
          component.refreshGrid = jest.fn();
          component.dataLoaded = false;
          component.typicalLineItemId = '123456';
          component.gridOptions = { columns: [], width: 100, height: 100 };
          jest.spyOn(component, 'refreshGrid');
          jest.spyOn(estimateTakeoffFacade, 'getTypicalLineItemsDetails');
          estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(auditTrailExpandedRowDetails);
          fixture.detectChanges();
  
          component.ngOnInit();
    
          expect(component.gridOptions.dataSource).toEqual([]);
          expect(component.refreshGrid).not.toHaveBeenCalled();
          expect(estimateTakeoffFacade.getTypicalLineItemsDetails).toHaveBeenCalled();
      });

      it(`should not set the datasource to the value emited from auditTrailExpandedRowDetails$ 
        observable but instead load the data from the service if the data is not already loaded but the auditTrailExpandedRowDetails is null `, () => {
          const auditTrailExpandedRowDetails =  null;
          
          initComponent();
          component.refreshGrid = jest.fn();
          component.dataLoaded = false;
          component.typicalLineItemId = '123456';
          component.gridOptions = { columns: [], width: 100, height: 100 };
          jest.spyOn(component, 'refreshGrid');
          jest.spyOn(estimateTakeoffFacade, 'getTypicalLineItemsDetails');
          estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(auditTrailExpandedRowDetails);
          fixture.detectChanges();
  
          component.ngOnInit();
    
          expect(component.dataLoaded).toEqual(false);  
          expect(component.gridOptions.dataSource).toEqual([]);
          expect(component.refreshGrid).not.toHaveBeenCalled();
          expect(estimateTakeoffFacade.getTypicalLineItemsDetails).toHaveBeenCalled();
      });
    });

    describe('grid options', () => {
      it(`should set the gridoptions and call createGridOptions `, () => {
        takeoffAuditTrailTypicalDetailGridConfig.options = { 
          columns: [], 
          width: 100, 
          height: 100, 
          selection: {showRowSelector : true} 
        };
        initComponent();
        component.gridOptions = null;
        component.ngOnInit();
  
        expect(component.gridOptions.editing.mode).toEqual('cell');  
        expect(component.gridOptions.selection.showRowSelector).toEqual(false);
      });
    });
   
  });

  describe('refresh grid', () => {
    it('should refresh the grid when refreshGrid is called', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailTypicalDetailGridComponent);
      const component = fixture.componentInstance;
     
      fixture.detectChanges();

      component.typicalDetailGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };
      const refreshGridSpy = jest.spyOn(component, 'refreshGrid');
      component.refreshGrid();

      fixture.detectChanges();
      expect(refreshGridSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe', () => {
      initComponent();
      jest.spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });
});
