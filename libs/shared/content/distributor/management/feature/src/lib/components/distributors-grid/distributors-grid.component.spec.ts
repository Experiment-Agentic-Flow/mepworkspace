import { MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { EMPTY, of, throwError } from 'rxjs';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';

import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorsGridComponent } from './distributors-grid.component';
import { DistributorsGridConfig } from './configuration/distributors-grid.config';
import {
  DistributorManagementFacade,
  DistributorManagementService,
} from '@hcworkspace/shared/content/distributor/management/data-access';
import { DistributorStatus } from '@hcworkspace/shared/content/distributor/management/model';
import { defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';

describe('DistributorsGridComponent', () => {
  let component: DistributorsGridComponent;
  let fixture: ComponentFixture<DistributorsGridComponent>;

  beforeEach(
    waitForAsync(() => {
      const mockGridOptions = <MEPGridOptions>{
        columns: [{ dataField: 'distributorId' }],
        editing: {},
      };

      const gridConfigStub = MockService(DistributorsGridConfig, {
        getGridOptions: () => {
          return mockGridOptions;
        },
      });

      const routerStub = MockService(Router);

      const distributorManagementFacadeStub = MockService(DistributorManagementFacade, {
        myDistributors$: EMPTY,
        distributors$: EMPTY,
        loadMyDistributors() {},
        loadDistributors() {},
        distributorDeleted() {},
      });

      const distributorManagementServiceStub = MockService(DistributorManagementService, {
        deleteDistributor: () => EMPTY,
        getDistributors: () => EMPTY
      });

      const toastServiceStub = MockService(ToastService, {
        success: () => {},
        error: () => {},
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule],
        declarations: [DistributorsGridComponent, MockComponent(MEPGridComponent), MockDirective(SpinnerDirective)],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: DistributorsGridConfig, useFactory: () => gridConfigStub },
          { provide: Router, useFactory: () => routerStub },
          { provide: DistributorManagementFacade, useFactory: () => distributorManagementFacadeStub },
          { provide: ToastService, useFactory: () => toastServiceStub },
          { provide: DistributorManagementService, useFactory: () => distributorManagementServiceStub },
        ],
      }).compileComponents();

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    })
  );

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  describe('Grid configuration', () => {
    it('should not allow grid editing', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing.allowUpdating).toBeFalsy();
    });
  });

  // describe('Datasource', () => {
  //   it('should setup paginated my distributors', () => {
  //     const distributors: Paginated<MyDistributor> = <any>{
  //       items: [
  //         {
  //           distributorId: '1',
  //           name: 'Distributor one',
  //         },
  //         {
  //           distributorId: '2',
  //           name: 'Distributor two',
  //         },
  //         {
  //           distributorId: '3',
  //           name: 'Distributor three',
  //         }
  //       ],
  //       pageNumber: 1,
  //       pageSize: 1,
  //       itemCount: 3,
  //       totalPages: 1,
  //       totalItems: 6
  //     };

  //     const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
  //     distributorManagementFacade.distributors$ = of(distributors);

  //     const distributorManagementService = TestBed.inject(DistributorManagementService);
  //     spyOn(distributorManagementService, 'getDistributors' as any).withArgs(3).and.returnValue(of(distributors));


  //     const fixture = TestBed.createComponent(DistributorsGridComponent);
  //     fixture.detectChanges();

  //     const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
  //     expect(mepGrid.gridOptions.dataSource).toEqual(distributors.items);

  //   })
  // })

  describe('Add distributor', () => {
    it('should display the add distributor button in the toolbar', () => {
      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.items[1]).toEqual(
        jasmine.objectContaining({ ...defaultCreateToolbarItem })
      );
    });

    it('should route to the add distributor page when the add distributor button is clicked', () => {
      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      component.gridOptions.toolbarOptions.items[1].itemClicked(null);

      expect(router.navigate).toHaveBeenCalledWith(['mydistributors/add']);
    });
  });

  describe('Delete Distributor', () => {
    it('should show disable tooltip text on hover delete button when no row selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('distributorManagement.distributorsGrid.disableDeleteTooltip')
        .and.returnValue('Select a distributor to remove' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toEqual('Select a distributor to remove');
    });

    it('should show disable tooltip text on hover delete button when submitted status distributor is selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('distributorManagement.distributorsGrid.disableDeleteTooltipOnSubmittedStatus')
        .and.returnValue('Submitted distributors cannot be removed' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: DistributorStatus.Submitted }] });
      mepGrid.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toEqual('Submitted distributors cannot be removed');
    });

    it('should show delete tooltip text on hover delete button when approved/rejected distributor is selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('distributorManagement.distributorsGrid.deleteTooltip')
        .and.returnValue('Remove Distributor' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: DistributorStatus.Approved }] });
      mepGrid.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toEqual('Remove Distributor');
    });

    it('should disable delete button when no row selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('distributorManagement.distributorsGrid.disableDeleteTooltip')
        .and.returnValue('Select a distributor to remove' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (emit = disabled));

      expect(emit).toBeTruthy();
    });

    it('should disable delete button when submitted distributor is selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('distributorManagement.distributorsGrid.disableDeleteTooltipOnSubmittedStatus')
        .and.returnValue('Submitted distributors cannot be removed' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: DistributorStatus.Submitted }] });
      mepGrid.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (emit = disabled));

      expect(emit).toBeTruthy();
    });

    it('should enable delete button when approved/rejected distributor is selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('distributorManagement.distributorsGrid.deleteTooltip')
        .and.returnValue('Remove Distributor' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: DistributorStatus.Approved }] });
      mepGrid.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toBeFalsy();
    });

    it('should remove selected distributor when delete button is clicked', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'deleteDistributor').withArgs('123').and.returnValue(of(false));

      fixture = TestBed.createComponent(DistributorsGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '1', relationshipId: '123', status: DistributorStatus.Approved }],
      });

      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});

      expect(distributorManagementService.deleteDistributor).toHaveBeenCalledWith('123');
    });

    it('should show success information when distributor successfully deleted', () => {
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject').and.callFake((key) => {
        if (key === 'distributorManagement.distributorsGrid.deleteDistributorSuccess') {
          return <any>'Successfully removed distributor';
        }

        return <any>'';
      });
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'deleteDistributor').withArgs('1').and.returnValue(of(false));

      fixture = TestBed.createComponent(DistributorsGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '123', relationshipId: '1', status: DistributorStatus.Approved }],
      });

      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      fixture.detectChanges();

      expect(toastService.success).toHaveBeenCalledWith('Successfully removed distributor');
    });

    it('should show failure information when delete distributor fails', () => {
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject').and.callFake((key) => {
        if (key === 'distributorManagement.distributorsGrid.deleteDistributorFailure') {
          return <any>'Failed to remove distributor';
        }

        return <any>'';
      });

      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'deleteDistributor')
        .withArgs('1')
        .and.returnValue(throwError('failed to delete distributor'));
      fixture = TestBed.createComponent(DistributorsGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '123', relationshipId: '1', status: DistributorStatus.Approved }],
      });

      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      fixture.detectChanges();

      expect(toastService.error).toHaveBeenCalledWith('Failed to remove distributor');
    });

    it('should clear selected distributor when delete distributor is failed', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'deleteDistributor')
        .withArgs('1')
        .and.returnValue(throwError('failed to delete distributor'));
      fixture = TestBed.createComponent(DistributorsGridComponent);
      fixture.detectChanges();
      fixture.componentInstance.mepGrid.dxGrid = <any>{
        instance: {
          clearSelection: jasmine.createSpy('clearSelection'),
        },
      };

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '123', relationshipId: '1', status: DistributorStatus.Approved }],
      });

      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      fixture.detectChanges();

      expect(fixture.componentInstance.mepGrid.dxGrid.instance.clearSelection).toHaveBeenCalled();
    });

    it('should hide the progress indicator on success', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'deleteDistributor').withArgs('1').and.returnValue(of(false));

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '123', relationshipId: '1', status: DistributorStatus.Approved }],
      });

      const spinnerStates = [];
      component.showBusy = true;
      spinnerStates.push(component.showBusy);

      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      fixture.detectChanges();
      spinnerStates.push(component.showBusy);

      expect(spinnerStates).toEqual([true, false]);
    });

    it('should hide progress indicator when delete distributor is failed', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'deleteDistributor')
        .withArgs('1')
        .and.returnValue(throwError('failed to delete distributor'));
      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      fixture.componentInstance.mepGrid.dxGrid = <any>{
        instance: {
          clearSelection: jasmine.createSpy('clearSelection'),
        },
      };

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '123', relationshipId: '1', status: DistributorStatus.Approved }],
      });

      const spinnerStates = [];
      component.showBusy = true;
      spinnerStates.push(component.showBusy);

      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      fixture.detectChanges();
      spinnerStates.push(component.showBusy);

      expect(spinnerStates).toEqual([true, false]);
    });

    it('should call  distributor deleted when distributor successfully deleted', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'deleteDistributor').withArgs('1').and.returnValue(of(false));
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      spyOn(distributorManagementFacade, 'distributorDeleted');

      fixture = TestBed.createComponent(DistributorsGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '123', relationshipId: '1', status: DistributorStatus.Approved }],
      });

      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      fixture.detectChanges();

      expect(distributorManagementFacade.distributorDeleted).toHaveBeenCalledTimes(1);
    });
  });
});
