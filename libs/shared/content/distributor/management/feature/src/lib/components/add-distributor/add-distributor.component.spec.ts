import { Directive, Input } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { EMPTY, of, throwError } from 'rxjs';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockModule, MockService } from 'ng-mocks';
import { DialogService } from '@ngneat/dialog';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorManagementService } from '@hcworkspace/shared/content/distributor/management/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';

import { AddDistributorComponent } from './add-distributor.component';
import { AddDistributorGridConfig } from './configuration/add-distributor-grid.config';
import { RequestConnectionDialogComponent } from '../request-connection-dialog/request-connection-dialog.component';
import { DistributorStatus } from '@hcworkspace/shared/content/distributor/management/model';
import { HttpErrorResponse } from '@angular/common/http';
import { scopeName } from '../../transloco.scope';
import { StateService } from '../../application-services/state.service';

@Directive({ selector: '[formGroup]' })
class FormGroupStubDirective {
  @Input() formGroup;
}

describe('AddDistributorComponent', () => {
  const formBuilder: FormBuilder = new FormBuilder();

  const dialogServiceStub = <any>{
    open() {
      return { afterClosed$: of(undefined) };
    },
  };

  beforeEach(
    waitForAsync(() => {
      const mockGridOptions = <MEPGridOptions>{
        columns: [{ dataField: 'distributorId' }],
        editing: {},
      };

      const gridConfigStub = MockService(AddDistributorGridConfig, {
        getGridOptions: () => {
          return mockGridOptions;
        },
      });

      const distributorManagementServiceStub = MockService(DistributorManagementService, <any>{
        searchDistributors: () => EMPTY,
      });

      const stateServiceStub = MockService(StateService, <any>{
        isRecommendDistributorsEnabled$: of(false),
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, MockModule(NgSelectModule)],
        declarations: [
          FormGroupStubDirective,
          AddDistributorComponent,
          MockComponent(MEPGridComponent),
          MockDirective(SpinnerDirective),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: FormBuilder, useFactory: () => formBuilder },
          { provide: AddDistributorGridConfig, useFactory: () => gridConfigStub },
          { provide: DialogService, useFactory: () => dialogServiceStub },
          { provide: DistributorManagementService, useFactory: () => distributorManagementServiceStub },
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: Router, useFactory: () => MockService(Router) },
        ],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(AddDistributorComponent);
    const component = fixture.componentInstance;
    component.mepGrid = <any>{ dxGrid: <any>{} };
    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect(component.zipCodeControl.value).toBeFalsy();
    expect(component.distanceControl.value).toBeFalsy();
    expect(component.industryControl.value).toBeFalsy();
  });

  it('should return undefined if the form is undefined', () => {
    const fixture = TestBed.createComponent(AddDistributorComponent);
    const component = fixture.componentInstance;

    component.searchCriteriaForm = undefined;

    expect(component.zipCodeControl).toEqual(undefined);
    expect(component.distanceControl).toEqual(undefined);
    expect(component.industryControl).toEqual(undefined);
  });

  describe('Grid configuration', () => {
    it('should not allow grid editing', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing.allowUpdating).toBeFalsy();
    });

    it('should set a localized no data text', () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translateObject = jasmine
        .createSpy('')
        .and.returnValue('')
        .withArgs('distributorManagement.addDistributors.noResultsText')
        .and.returnValue('no-data-available');

      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataText).toEqual('no-data-available');
    });

    it('should add id and class for grid toolbar', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const args = <any>{ toolbarOptions: { elementAttr: {} } };
      mepGrid.gridOptions.onToolbarPreparing(args);

      expect(args.toolbarOptions.elementAttr.id).toEqual('distributorsGridToolbar');
      expect(args.toolbarOptions.elementAttr.class).toEqual('mep-toolbar');
    });
  });

  describe('Recommend Supplier', () => {
    it('should show the Recommend Supplier button when user has the required Feature Flag', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isRecommendDistributorsEnabled$ = of(true);
      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.toolbarOptions.items
        .find((i) => i.id === 'recommendSupplier')
        .hideItem$.subscribe((hide) => (emit = hide));

      expect(emit).toBeFalsy();
    });

    it('should hide the Recommend Supplier button when user does NOT have the required Feature Flag', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.toolbarOptions.items
        .find((i) => i.id === 'recommendSupplier')
        .hideItem$.subscribe((hide) => (emit = hide));

      expect(emit).toBeTruthy();
    });

    it('should route to the Recommend Supplier page when the Recommend Supplier button is clicked', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      component.gridOptions.toolbarOptions.items.find((i) => i.id === 'recommendSupplier').itemClicked(null);

      expect(router.navigate).toHaveBeenCalledWith(['/mydistributors/recommendSupplier']);
    });
  });

  describe('Add Connection', () => {
    it('should show disable tooltip text on hover Add Connection button when no row selected', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject')
        .withArgs('distributorManagement.addDistributors.addConnectionDisabledTooltip')
        .and.returnValue('To add a connection, select a row first' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.toolbarOptions.items
        .find((i) => i.id === 'addConnection')
        .tooltipText$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toEqual('To add a connection, select a row first');
    });

    it('should disable Add Connection button when no row selected', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.toolbarOptions.items
        .find((i) => i.id === 'addConnection')
        .disableItem$.subscribe((disabled) => (emit = disabled));

      expect(emit).toBeTruthy();
    });

    it('should disable Add Connection button when submitted distributor is selected', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: DistributorStatus.Submitted }] });
      mepGrid.gridOptions.toolbarOptions.items
        .find((i) => i.id === 'addConnection')
        .disableItem$.subscribe((disabled) => (emit = disabled));

      expect(emit).toBeTruthy();
    });

    it('should show Add Connection tooltip text when available distributor is selected', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject')
        .withArgs('distributorManagement.addDistributors.addConnection')
        .and.returnValue('Add Connection' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: DistributorStatus.Available }] });
      mepGrid.gridOptions.toolbarOptions.items
        .find((i) => i.id === 'addConnection')
        .tooltipText$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toEqual('Add Connection');
    });

    it('should show the Request Distributor Connection dialog when the Add Connection button is clicked', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const dialogSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
      component.gridOptions.toolbarOptions.items.find((i) => i.id === 'addConnection').itemClicked(null);
      expect(dialogSpy).toHaveBeenCalledWith(RequestConnectionDialogComponent, {
        width: 353,
        closeButton: false,
        enableClose: false,
        data: { distributor: undefined },
      });
    });

    it('should refresh grid on add connection success', async () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh() {},
          },
        },
      };
      spyOn(component.mepGrid.dxGrid.instance, 'refresh');
      spyOn(dialogServiceStub, 'open').and.returnValue({ afterClosed$: of(true) });
      fixture.detectChanges();

      component.gridOptions.toolbarOptions.items.find((i) => i.id === 'addConnection').itemClicked(null);
      await fixture.whenStable();

      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    });

    it('should not refresh grid on add connection failed', async () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh() {},
          },
        },
      };
      spyOn(component.mepGrid.dxGrid.instance, 'refresh');
      spyOn(dialogServiceStub, 'open').and.returnValue({ afterClosed$: of(false) });
      fixture.detectChanges();

      component.gridOptions.toolbarOptions.items.find((i) => i.id === 'addConnection').itemClicked(null);
      await fixture.whenStable();

      expect(component.mepGrid.dxGrid.instance.refresh).not.toHaveBeenCalled();
    });
  });

  describe('Search Button', () => {
    it('should disable the search button when zip code is not specified', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.zipCodeControl.setValue(undefined);
      component.distanceControl.setValue({ description: '1 mile', distance: 1 });
      component.industryControl.setValue('Electrical');
      fixture.detectChanges();

      const submitButton = fixture.debugElement.query(By.css('#btnSearch')).nativeElement as HTMLButtonElement;
      expect(submitButton.disabled).toBeTruthy();
    });

    it('should disable the search button when distance is not specified', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.zipCodeControl.setValue('12345');
      component.distanceControl.setValue(undefined);
      component.industryControl.setValue('Electrical');
      fixture.detectChanges();

      const submitButton = fixture.debugElement.query(By.css('#btnSearch')).nativeElement as HTMLButtonElement;
      expect(submitButton.disabled).toBeTruthy();
    });

    it('should disable the search button when industry is not specified', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.zipCodeControl.setValue('12345');
      component.distanceControl.setValue({ description: '1 mile', distance: 1 });
      component.industryControl.setValue(undefined);
      fixture.detectChanges();

      const submitButton = fixture.debugElement.query(By.css('#btnSearch')).nativeElement as HTMLButtonElement;
      expect(submitButton.disabled).toBeTruthy();
    });

    it('should enable the search button when all search criteria are specified', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.zipCodeControl.setValue('12345');
      component.distanceControl.setValue({ description: '1 mile', distance: 1 });
      component.industryControl.setValue('Electrical');
      fixture.detectChanges();

      const submitButton = fixture.debugElement.query(By.css('#btnSearch')).nativeElement as HTMLButtonElement;
      expect(submitButton.disabled).toBeFalsy();
    });
  });

  describe('Form Submit', () => {
    it('should show the spinner while submit operation is in progress', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const spinnerStates = [];
      spinnerStates.push(component.showBusy);
      component.onFormSubmit();
      spinnerStates.push(component.showBusy);

      expect(spinnerStates).toEqual([false, true]);
    });

    it('should set datasource', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toEqual([]);
      component.onFormSubmit();

      expect(component.gridOptions.dataSource).not.toEqual([]);
    });
  });

  describe('loadDistributors', () => {
    it('should call the searchDistributors with zip code, distance, industry and pagination', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.zipCodeControl.setValue('12345');
      component.distanceControl.setValue({ description: '5 miles', distance: 5 });
      component.industryControl.setValue({ industryKey: 'E', industryValue: 'Electrical' });
      fixture.detectChanges();

      const distributorManagementService = TestBed.inject(DistributorManagementService);
      const searchDistributorsSpy = spyOn(distributorManagementService, 'searchDistributors').and.returnValue(
        of({} as any)
      );

      component.loadDistributors({
        skip: 0,
        take: 20,
      } as any);
      fixture.detectChanges();

      expect(searchDistributorsSpy).toHaveBeenCalledWith('12345', 5, ['E'], 1, 20);
    });

    it('should return data with status as available and total count', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.zipCodeControl.setValue('12345');
      component.distanceControl.setValue({ description: '5 miles', distance: 5 });
      component.industryControl.setValue({ industryKey: 'E', industryValue: 'Electrical' });
      fixture.detectChanges();

      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'searchDistributors').and.returnValue(
        of({
          items: [
            {
              distributorId: '1',
              name: '1',
            },
            {
              distributorId: '2',
              name: '2',
            },
          ],
          totalItems: 100,
        } as any)
      );

      component
        .loadDistributors({
          skip: 0,
          take: 20,
        } as any)
        .then((result) => {
          expect(result).toEqual({
            data: [
              {
                distributorId: '1',
                name: '1',
                status: 'Available',
              },
              {
                distributorId: '2',
                name: '2',
                status: 'Available',
              },
            ],
            totalCount: 100,
          });
        });
      fixture.detectChanges();
    });

    it('should call the searchDistributors with proper page number and page size', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.zipCodeControl.setValue('12345');
      component.distanceControl.setValue({ description: '5 miles', distance: 5 });
      component.industryControl.setValue({ industryKey: 'E', industryValue: 'Electrical' });
      fixture.detectChanges();

      const distributorManagementService = TestBed.inject(DistributorManagementService);
      const searchDistributorsSpy = spyOn(distributorManagementService, 'searchDistributors').and.returnValue(
        of({} as any)
      );

      component.loadDistributors({
        skip: 50,
        take: 20,
      } as any);
      fixture.detectChanges();

      expect(searchDistributorsSpy).toHaveBeenCalledWith('12345', 5, ['E'], 3, 20);
    });

    it('should empty list and set total count to 0 on error', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.zipCodeControl.setValue('12345');
      component.distanceControl.setValue({ description: '5 miles', distance: 5 });
      component.industryControl.setValue({ industryKey: 'E', industryValue: 'Electrical' });
      fixture.detectChanges();

      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'searchDistributors').and.returnValue(
        throwError(new HttpErrorResponse({ status: 401 }))
      );

      component
        .loadDistributors({
          skip: 40,
          take: 20,
        } as any)
        .then(function (result) {
          expect(result).toEqual({
            data: [],
            totalCount: 0,
          } as any);
        });
    });
  });

  describe('loadDistances', () => {
    it('should translate distance filter dropdown', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.callFake((key) => {
        let translatedValue;
        switch (key) {
          case `${scopeName}.addDistributors.within1Mile`:
            translatedValue = '1 mile';
            break;
          case `${scopeName}.addDistributors.within5Miles`:
            translatedValue = '5 miles';
            break;
          case `${scopeName}.addDistributors.within10Miles`:
            translatedValue = '10 miles';
            break;
          case `${scopeName}.addDistributors.within15Miles`:
            translatedValue = '15 miles';
            break;
          case `${scopeName}.addDistributors.anyDistance`:
            translatedValue = 'any distance';
            break;
        }

        return translatedValue;
      });
      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      const component = fixture.debugElement.query(By.css('#distanceSelect')).injector.get(NgSelectComponent);

      expect(component.ngOptions.get(0).value.description).toEqual('1 mile');
      expect(component.ngOptions.get(1).value.description).toEqual('5 miles');
      expect(component.ngOptions.get(2).value.description).toEqual('10 miles');
      expect(component.ngOptions.get(3).value.description).toEqual('15 miles');
      expect(component.ngOptions.get(4).value.description).toEqual('any distance');
    });
  });
});
