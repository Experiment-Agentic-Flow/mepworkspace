import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormBuilder } from '@angular/forms';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { DialogService } from '@ngneat/dialog';
import { NgSelectModule } from '@ng-select/ng-select';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorManagementFacade } from '@hcworkspace/shared/distributor-management/data-access';
import { defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';

import { AddDistributorComponent } from './add-distributor.component';
import { AddDistributorGridConfig } from './configuration/add-distributor-grid.config';
import { RequestConnectionDialogComponent } from '../request-connection-dialog/request-connection-dialog.component';
import { NoDataPlaceholderComponent } from 'libs/shared/ui/src/lib/components/no-data-placeholder/no-data-placeholder.component';

@Directive({ selector: '[formGroup]' })
class FormGroupStubDirective {
  @Input() formGroup;
}

describe('AddDistributorComponent', () => {
  let component: AddDistributorComponent;
  let fixture: ComponentFixture<AddDistributorComponent>;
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
        loadDistributors() {},
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, NgSelectModule],
        declarations: [
          FormGroupStubDirective,
          AddDistributorComponent,
          MockComponent(MEPGridComponent),
          MockComponent(NoDataPlaceholderComponent),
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

  beforeEach(() => {
    fixture = TestBed.createComponent(AddDistributorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.zipCodeControl.value).toBeFalsy();
    expect(component.distanceControl.value).toBeFalsy();
    expect(component.industryControl.value).toBeFalsy();
  });

  describe('Grid configuration', () => {
    it('should not allow grid editing', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing.allowUpdating).toBeFalsy();
    });

    it('should show info graphic when there is no data in the grid', () => {
      fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      const noDataPlaceholder = fixture.debugElement
        .query(By.directive(NoDataPlaceholderComponent))
        .injector.get(NoDataPlaceholderComponent);
      expect(noDataPlaceholder).toBeDefined();
      expect(noDataPlaceholder.title).toEqual('en.distributorManagement.addDistributors.beginYourSearchTextTitle');
      expect(noDataPlaceholder.message).toEqual('en.distributorManagement.addDistributors.beginYourSearchTextMessage');
    });

    it('should not show info graphic when data exists in the grid', () => {
      fixture = TestBed.createComponent(AddDistributorComponent);
      component = fixture.componentInstance;
      component.hasDistributors = true;
      fixture.detectChanges();

      const noDataPlaceholder = fixture.debugElement.query(By.directive(NoDataPlaceholderComponent));
      expect(noDataPlaceholder).toBeNull();
    });
  });

  describe('Add Connection', () => {
    it('should display the Add Connection button in the toolbar', () => {
      fixture = TestBed.createComponent(AddDistributorComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.items[0]).toEqual(
        jasmine.objectContaining({ ...defaultCreateToolbarItem })
      );
    });

    it('should show the Request Distributor Connection dialog when the Add Connection button is clicked', () => {
      fixture = TestBed.createComponent(AddDistributorComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const dialogSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
      component.gridOptions.toolbarOptions.items[0].itemClicked(null);

      expect(dialogSpy).toHaveBeenCalledWith(RequestConnectionDialogComponent);
    });
  });
});
