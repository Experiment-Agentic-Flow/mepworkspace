import { Directive, Input } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormBuilder } from '@angular/forms';
import { EMPTY, of, Subject } from 'rxjs';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { DialogService } from '@ngneat/dialog';
import { NgSelectModule } from '@ng-select/ng-select';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/ui';

import { AddDistributorComponent } from './add-distributor.component';
import { AddDistributorGridConfig } from './configuration/add-distributor-grid.config';
import { RequestConnectionDialogComponent } from '../request-connection-dialog/request-connection-dialog.component';
import { DistributorStatus } from '@hcworkspace/shared/content/distributor/management/model';

@Directive({ selector: '[formGroup]' })
class FormGroupStubDirective {
  @Input() formGroup;
}

describe('AddDistributorComponent', () => {
  const formBuilder: FormBuilder = new FormBuilder();

  const dialogServiceStub = <any>{
    open() {},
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

      const distributorManagementFacadeStub = MockService(DistributorManagementFacade, <any>{
        searchDistributors() {},
        submitConnectionRequest() {},
        resetSubmitConnectionRequestFlags() {},
        searchedDistributors$: EMPTY,
        isSubmitConnectionRequestSuccess$: of(false),
        isSubmitConnectionRequestFailed$: of(false),
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, NgSelectModule],
        declarations: [
          FormGroupStubDirective,
          AddDistributorComponent,
          MockComponent(MEPGridComponent),
          MockComponent(SpinnerDirective),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: FormBuilder, useFactory: () => formBuilder },
          { provide: AddDistributorGridConfig, useFactory: () => gridConfigStub },
          { provide: DistributorManagementFacade, useFactory: () => distributorManagementFacadeStub },
          { provide: DialogService, useFactory: () => dialogServiceStub },
        ],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
    distributorManagementFacade.searchedDistributors$ = <any>of({});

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

  describe('Add Connection', () => {
    it('should show disable tooltip text on hover Add Connection button when no row selected', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject')
        .withArgs('distributorManagement.addDistributors.addConnectionDisabledTooltip')
        .and.returnValue(<any>'To add a connection, select a row first');

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toEqual('To add a connection, select a row first');
    });

    it('should disable Add Connection button when no row selected', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (emit = disabled));

      expect(emit).toBeTruthy();
    });

    it('should disable Add Connection button when submitted distributor is selected', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: [{ status: DistributorStatus.Submitted }] });
      mepGrid.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (emit = disabled));

      expect(emit).toBeTruthy();
    });

    it('should show Add Connection tooltip text when available distributor is selected', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject')
        .withArgs('distributorManagement.addDistributors.addConnection')
        .and.returnValue(<any>'Add Connection');

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: [{ status: DistributorStatus.Available }] });
      mepGrid.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toEqual('Add Connection');
    });

    it('should show the Request Distributor Connection dialog when the Add Connection button is clicked', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const dialogSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
      component.gridOptions.toolbarOptions.items[0].itemClicked(null);

      expect(dialogSpy).toHaveBeenCalledWith(RequestConnectionDialogComponent, {
        width: 353,
        closeButton: false,
        enableClose: false,
        data: { distributor: undefined },
      });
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
    it('onFormSubmit() should call the searchDistributors() service method', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      const searchDistributorsSpy = spyOn(distributorManagementFacade, 'searchDistributors');

      component.zipCodeControl.setValue('12345');
      component.distanceControl.setValue({ description: '5 miles', distance: 5 });
      component.industryControl.setValue({ industryKey: 'electrical', industryValue: 'Electrical' });
      fixture.detectChanges();

      component.mepGrid = <any>{ dxGrid: <any>{} };
      component.onFormSubmit();

      expect(searchDistributorsSpy).toHaveBeenCalledWith('12345', 5, 'electrical');
    });

    it('should show the spinner while submit operation is in progress', () => {
      const searchedDistributorsSubject = new Subject();
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      distributorManagementFacade.searchedDistributors$ = <any>searchedDistributorsSubject.asObservable();

      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.zipCodeControl.setValue('12345');
      component.distanceControl.setValue({ description: '5 miles', distance: 5 });
      component.industryControl.setValue('Electrical');
      fixture.detectChanges();

      const spinnerStates = [];
      spinnerStates.push(component.showBusy);
      component.onFormSubmit();
      spinnerStates.push(component.showBusy);
      searchedDistributorsSubject.next(null);
      spinnerStates.push(component.showBusy);

      expect(spinnerStates).toEqual([false, true, false]);
    });
  });
});
