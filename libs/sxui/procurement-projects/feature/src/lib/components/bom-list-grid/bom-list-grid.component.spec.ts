import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { StateService } from '../../application-services/state.service';
import { DialogRef, DialogService } from '@ngneat/dialog';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockService } from 'ng-mocks';

import { BomListGridComponent } from './bom-list-grid.component';
import { BomListGridConfig } from './configuration/bom-list-grid-config';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { CreateBomSignalRReceiverService, SxuiProjectsEffects, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { BehaviorSubject, EMPTY, Observable, of, Subject } from 'rxjs';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { CreateBomComponent } from '../create-bom/create-bom.component';
import { ComponentRef } from '@angular/core';

describe('BomListGridComponent', () => {
  let component: BomListGridComponent;
  let fixture: ComponentFixture<BomListGridComponent>;
  let createBomToolbarItem: MEPToolbarItem;

  beforeEach(async () => {
    const mockGridOptions = <MEPGridOptions>{
      columns: [{ dataField: 'name' }, { dataField: 'description' }],
      onContentReady: undefined,
    };
    const gridConfigStub = MockService(BomListGridConfig, {
      getGridOptions: () => {
        return mockGridOptions;
      },
    });
    const sxuiProjectsFacade: SxuiProjectsFacade = <any>{
      selectedProject$: of(<ProjectResponse>{}),
      boms$: EMPTY,
      loadBoms() { },
    };
    const sxuiProjectsEffects: SxuiProjectsEffects = <any>{

    }

    const dialogServiceStub = <any>{
      open() { },
      close() { }
    };

    const signalRServiceStub = MockService(CreateBomSignalRReceiverService, {
      createBomRequest: new BehaviorSubject<string>('aaaa'),
      createBomSuccessSubject: new BehaviorSubject<string>(undefined),
      createBomSuccess$: new Subject<string>().asObservable(),
      createBomFailed$: new BehaviorSubject<string>('aaaa'),
      bomResultReceivingSubject: new BehaviorSubject<boolean>(false)
    });

    const stateServiceStub = MockService(StateService, {
      applicationName: 'app-name',
      isCreateOrdersFailure$: EMPTY,
      isCreateOrdersSuccess$: EMPTY,
      isPublishItemsForDistributorPricingFailure$: EMPTY,
      isPublishItemsForDistributorPricingSuccess$: EMPTY,
      sessionToken$: EMPTY,
      userId$: EMPTY,
      isDigitalOrdersEnabled$: of(false),
      isCreateBomEnabled$: of(true),
      createOrders: () => { },
      publishItemsForDistributorPricing: () => { }
    })

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [BomListGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: BomListGridConfig, useFactory: () => gridConfigStub },
        { provide: SxuiProjectsFacade, useFactory: () => sxuiProjectsFacade },
        { provide: SxuiProjectsEffects, useFactory: () => sxuiProjectsEffects },
        { provide: DialogService, useFactory: () => dialogServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: CreateBomSignalRReceiverService, useFactory: () => signalRServiceStub }
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BomListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    createBomToolbarItem = fixture.componentInstance.gridOptions.toolbarOptions.items.find(
      (i) => i.id === "createNewBom"
    )
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid options', () => {
    it('should set the grid dataSource', () => {
      const boms = <any>[{ name: 'Bom 1' }, { name: 'Bom 2' }];
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      sxuiProjectsFacade.boms$ = of(boms);
      sxuiProjectsFacade.selectedProject$ = of(<ProjectResponse>{ name: 'test-project' });
      const fixture = TestBed.createComponent(BomListGridComponent);
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.dataSource).toEqual(boms);
    });

    it('should set the right columns for the grid and the editing mode to cell', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const dataFields = ['name', 'description'];

      dataFields.forEach((dataField, index) => {
        expect(mepGrid.gridOptions.columns[index].dataField).toEqual(dataField);
      });
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    });

    it('should set the "No Data" message when there is no data available', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataText).toEqual('en.procurementProjects.projectDetails.bomListGrid.noData');
    });

    it('should handle create new bom click from the toolbar', () => {
      spyOn(component, 'onCreateNewBomClicked')
      createBomToolbarItem.itemClicked({});

      fixture.detectChanges();

      expect(component.onCreateNewBomClicked).toHaveBeenCalled();
    })
  });

  describe('SignalR events', () => {

    it('should react to BOM create success', () => {
      spyOn(component, 'closeDialog')
      const signalR = TestBed.inject(CreateBomSignalRReceiverService);
      signalR.createBomSuccessSubject = new BehaviorSubject<string>(undefined)
      signalR.createBomSuccess$ = signalR.createBomSuccessSubject.asObservable()
      component.ngOnInit();
      fixture.detectChanges();

      component.onCreateNewBomClicked();

      signalR.createBomSuccessSubject.next("7f882a5c-dc14-4248-b85d-059a9dec1b7c")

      expect(component.closeDialog).toHaveBeenCalled();
    });

    it('should react to BOM create failure', () => {
      spyOn(component, 'closeDialog')
      createBomToolbarItem.itemClicked({});
      const signalR = TestBed.inject(CreateBomSignalRReceiverService);
      signalR.createBomFailedSubject = new BehaviorSubject<string>(undefined)
      signalR.createBomFailed$ = signalR.createBomFailedSubject.asObservable()

      fixture.detectChanges();
      signalR.createBomFailed$ = of('12345');

      expect(component.closeDialog).toHaveBeenCalledTimes(0);
    });

  });

  it('should call close on ngOnDestroy if dialogRef is defined', () => {
    let dialogRefSpy: jasmine.SpyObj<DialogRef<any, any, ComponentRef<CreateBomComponent>>>;
    dialogRefSpy = jasmine.createSpyObj('DialogRef', ['close']);
    component.dialogRef = dialogRefSpy;

    component.ngOnDestroy();

    expect(dialogRefSpy.close).toHaveBeenCalledWith(CreateBomComponent);
  });
});
