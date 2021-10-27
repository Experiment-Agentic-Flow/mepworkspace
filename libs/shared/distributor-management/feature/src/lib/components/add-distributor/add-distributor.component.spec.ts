import { Directive, Input } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormBuilder } from '@angular/forms';
import { EMPTY, of } from 'rxjs';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { DialogService } from '@ngneat/dialog';
import { NgSelectModule } from '@ng-select/ng-select';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorManagementFacade } from '@hcworkspace/shared/distributor-management/data-access';
import { defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SpinnerDirective } from '@hcworkspace/shared/ui';

import { AddDistributorComponent } from './add-distributor.component';
import { AddDistributorGridConfig } from './configuration/add-distributor-grid.config';
import { RequestConnectionDialogComponent } from '../request-connection-dialog/request-connection-dialog.component';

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
        searchedDistributors$: EMPTY,
        searchDistributors() {},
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
  });

  describe('Add Connection', () => {
    it('should display the Add Connection button in the toolbar', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.items[0]).toEqual(
        jasmine.objectContaining({ ...defaultCreateToolbarItem })
      );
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
      });
    });
  });

  describe('Search Button', () => {
    it('should disable the search button when zip code is not specified', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.zipCodeControl.setValue(undefined);
      component.distanceControl.setValue('1 mile');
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
      component.distanceControl.setValue('1 mile');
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
      component.distanceControl.setValue('1 mile');
      component.industryControl.setValue('Electrical');
      fixture.detectChanges();

      const submitButton = fixture.debugElement.query(By.css('#btnSearch')).nativeElement as HTMLButtonElement;
      expect(submitButton.disabled).toBeFalsy();
    });
  });

  describe('Dropdown Conversion', () => {
    it('should convert the user radius selection to actual miles', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;

      expect(component.convertRadiusToMiles('1 mile')).toEqual('1');
      expect(component.convertRadiusToMiles('5 miles')).toEqual('5');
      expect(component.convertRadiusToMiles('10 miles')).toEqual('10');
      expect(component.convertRadiusToMiles('15 miles')).toEqual('15');
      expect(component.convertRadiusToMiles('99')).toEqual('-1');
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
      component.distanceControl.setValue('5 miles');
      component.industryControl.setValue('Electrical');
      fixture.detectChanges();

      component.mepGrid = <any>{ dxGrid: <any>{} };
      component.onFormSubmit();

      expect(searchDistributorsSpy).toHaveBeenCalledWith('12345', '5', 'Electrical');
    });
  });
});
