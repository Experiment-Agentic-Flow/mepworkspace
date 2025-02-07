import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffAuditTrailAssemblyDetailGridComponent } from './takeoff-audit-trail-assembly-detail-grid.component';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TakeoffAuditTrailAssemblyDetailGridConfig } from './configuration/takeoff-audit-trail-assembly-detail-grid.config';

describe('TakeoffAuditTrailAssemblyDetailGridComponent ', () => {
  let component: TakeoffAuditTrailAssemblyDetailGridComponent ;
  let fixture: ComponentFixture<TakeoffAuditTrailAssemblyDetailGridComponent>;
  const estimateTakeoffFacade = MockService(EstimateTakeoffFacade, {
    expandedAssemblyLineItems$: EMPTY,
  });

  const takeoffAuditTrailAssemblyDetailGridConfig = MockService(TakeoffAuditTrailAssemblyDetailGridConfig);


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
        TakeoffAuditTrailAssemblyDetailGridComponent,
        MockComponent(MEPGridComponent),
       ],
      providers: [
        { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacade },
        { provide: TakeoffAuditTrailAssemblyDetailGridConfig, useValue: takeoffAuditTrailAssemblyDetailGridConfig },
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(TakeoffAuditTrailAssemblyDetailGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    describe('expandedAssemblyLineItems$', () => {
      it(`should set the datasource to the value emited from expandedAssemblyLineItems$ and call refreshGrid and set the dataLoaded flag to true,
        if the data isnt already loaded, the assembly line item is in the list, 
        the dataLoaded flag is false and gridoptions is not null`, () => {
        const expandedAssemblyLineItems = <any>[
          {
            id: '123456',
            children: [{ id: '2' }],
          },
        ];
        
        initComponent();
        component.refreshGrid = jest.fn();
        component.dataLoaded = false;
        component.assemblyLineItemId = '123456';
        component.gridOptions = { columns: [], width: 100, height: 100 };
        jest.spyOn(component, 'refreshGrid');
        estimateTakeoffFacade.expandedAssemblyLineItems$ = of(expandedAssemblyLineItems);
        fixture.detectChanges();

        component.ngOnInit();
  
        expect(component.dataLoaded).toEqual(true);  
        expect(component.gridOptions.dataSource).toEqual([{ id: '2' }]);
        expect(component.refreshGrid).toHaveBeenCalled();
      });

      it(`should not set the datasource to the value emited from expandedAssemblyLineItems$ 
        observable if the data is already loaded `, () => {
          const expandedAssemblyLineItems = <any>[
            {
              id: '123456',
              children: [{ id: '2' }],
            },
          ];
          
          initComponent();
          component.refreshGrid = jest.fn();
          component.dataLoaded = true;
          component.assemblyLineItemId = '123456';
          component.gridOptions = { columns: [], width: 100, height: 100 };
          jest.spyOn(component, 'refreshGrid');
          estimateTakeoffFacade.expandedAssemblyLineItems$ = of(expandedAssemblyLineItems);
          fixture.detectChanges();
  
          component.ngOnInit();
    
          expect(component.dataLoaded).toEqual(true);  
          expect(component.gridOptions.dataSource).toEqual([]);
          expect(component.refreshGrid).not.toHaveBeenCalled();
      });

      it(`should not set the datasource to the value emited from expandedAssemblyLineItems$ 
        observable if the data is not already loaded but the expandedAssemblyLineItems is null `, () => {
          const expandedAssemblyLineItems =  null;
          
          initComponent();
          component.refreshGrid = jest.fn();
          component.dataLoaded = false;
          component.assemblyLineItemId = '123456';
          component.gridOptions = { columns: [], width: 100, height: 100 };
          jest.spyOn(component, 'refreshGrid');
          estimateTakeoffFacade.expandedAssemblyLineItems$ = of(expandedAssemblyLineItems);
          fixture.detectChanges();
  
          component.ngOnInit();
    
          expect(component.dataLoaded).toEqual(false);  
          expect(component.gridOptions.dataSource).toEqual([]);
          expect(component.refreshGrid).not.toHaveBeenCalled();
      });
    });

    describe('grid options', () => {
      it(`should set the gridoptions and call createGridOptions `, () => {
        takeoffAuditTrailAssemblyDetailGridConfig.options = { columns: [], width: 100, height: 100 };
        initComponent();
        component.gridOptions = null;
        component.ngOnInit();
  
        expect(component.gridOptions.width).toEqual('70%');  
      });
    });
   
  });

  describe('refresh grid', () => {
    it('should refresh the grid when refreshGrid is called', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailAssemblyDetailGridComponent);
      const component = fixture.componentInstance;
     
      fixture.detectChanges();

      component.assemblyDetailGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };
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
