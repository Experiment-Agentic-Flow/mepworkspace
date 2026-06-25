import { Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { DistributorService } from '@hcworkspace/shared/content/distributor/management/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { NgOptionComponent, NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { DialogService } from '@ngneat/dialog';
import { Store } from '@ngrx/store';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of, throwError } from 'rxjs';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { applicationSettingsQuery } from '@hcworkspace/shared/application-settings/data-access';
import { RelationshipStatus } from '@hcworkspace/shared/content/distributor/management/model';
import { featureScopeName } from '../../transloco.scope';
import { RequestConnectionDialogComponent } from '../request-connection-dialog/request-connection-dialog.component';
import { AddDistributorComponent } from './add-distributor.component';
import { AddDistributorGridConfig } from './configuration/add-distributor-grid.config';

@Directive({
  selector: '[formGroup]',
  standalone: false,
})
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

  beforeEach(waitForAsync(() => {
    const mockGridOptions = <MEPGridOptions>{
      columns: [{ dataField: 'distributorId' }],
      editing: {},
    };

    const gridConfigStub = MockService(AddDistributorGridConfig, {
      getGridOptions: () => {
        return mockGridOptions;
      },
    });

    const distributorServiceStub = MockService(DistributorService, <any>{
      searchDistributors: () => EMPTY,
    });

    const storeStub = MockService(Store, {
      select: () => EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [
        CommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        NgSelectModule,
      ],
      declarations: [
        FormGroupStubDirective,
        AddDistributorComponent,
        MockComponent(MEPGridComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: AddDistributorGridConfig, useFactory: () => gridConfigStub },
        { provide: DialogService, useFactory: () => dialogServiceStub },
        { provide: DistributorService, useFactory: () => distributorServiceStub },
        { provide: Router, useFactory: () => MockService(Router) },
        { provide: Store, useFactory: () => storeStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  }));

  afterEach(() => {
    jest.resetAllMocks();
  });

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
      const translocoSpy = jest.spyOn(transloco, 'translateObject' as any).mockReturnValue('no-data-available' as any);

      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataText).toEqual('no-data-available');
      expect(translocoSpy).toHaveBeenCalledWith('distributorManagement.addDistributors.noResultsText');
    });
  });

  describe('Recommend Supplier', () => {
    it('should route to the Recommend Supplier page when the Recommend Supplier button is clicked', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate');
      component.gridOptions.toolbarOptions.items.find((i) => i.id === 'recommendSupplier').itemClicked(null);

      expect(router.navigate).toHaveBeenCalledWith(['/mydistributors', 'recommendSupplier']);
    });
  });

  describe('Add Connection', () => {
    it('should show disable tooltip text on hover Add Connection button when no row selected', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest
        .spyOn(translocoService, 'translateObject' as any)
        .mockReturnValue('To add a connection, select a row first' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.toolbarOptions.items
        .find((i) => i.id === 'addConnection')
        .tooltipText$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toEqual('To add a connection, select a row first');
      expect(translocoSpy).toHaveBeenCalledWith('distributorManagement.addDistributors.addConnectionDisabledTooltip');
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
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: RelationshipStatus.Submitted }] });
      mepGrid.gridOptions.toolbarOptions.items
        .find((i) => i.id === 'addConnection')
        .disableItem$.subscribe((disabled) => (emit = disabled));

      expect(emit).toBeTruthy();
    });

    it('should show Add Connection tooltip text when available distributor is selected', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest
        .spyOn(translocoService, 'translateObject' as any)
        .mockReturnValue('Add Connection' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: RelationshipStatus.Available }] });
      mepGrid.gridOptions.toolbarOptions.items
        .find((i) => i.id === 'addConnection')
        .tooltipText$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toEqual('Add Connection');
      expect(translocoSpy).toHaveBeenCalledWith('distributorManagement.addDistributors.addConnection');
    });

    it('should show the Request Distributor Connection dialog when the Add Connection button is clicked', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const dialogSpy = jest.spyOn(dialogServiceStub, 'open');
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
      jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');
      jest.spyOn(dialogServiceStub, 'open').mockReturnValue({ afterClosed$: of(true) });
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
      jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');
      jest.spyOn(dialogServiceStub, 'open').mockReturnValue({ afterClosed$: of(false) });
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
      const store = TestBed.inject(Store);
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === applicationSettingsQuery.getRegion) {
          return of('US');
        }

        return EMPTY;
      });

      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.zipCodeControl.setValue('12345');
      component.distanceControl.setValue({ description: '5 miles', distance: 5 });
      component.industryControl.setValue({ industryKey: 'E', industryValue: 'Electrical' });
      fixture.detectChanges();

      const distributorService = TestBed.inject(DistributorService);
      const searchDistributorsSpy = jest.spyOn(distributorService, 'searchDistributors').mockReturnValue(of({} as any));

      component.loadDistributors({
        skip: 0,
        take: 20,
      } as any);
      fixture.detectChanges();

      expect(searchDistributorsSpy).toHaveBeenCalledWith('US', '12345', 5, ['E'], 1, 20);
    });

    it('should return data with status as available and total count', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.zipCodeControl.setValue('12345');
      component.distanceControl.setValue({ description: '5 miles', distance: 5 });
      component.industryControl.setValue({ industryKey: 'E', industryValue: 'Electrical' });
      fixture.detectChanges();

      const distributorService = TestBed.inject(DistributorService);
      jest.spyOn(distributorService, 'searchDistributors').mockReturnValue(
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
      const store = TestBed.inject(Store);
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === applicationSettingsQuery.getRegion) {
          return of('GB');
        }

        return EMPTY;
      });

      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.zipCodeControl.setValue('12345');
      component.distanceControl.setValue({ description: '5 miles', distance: 5 });
      component.industryControl.setValue({ industryKey: 'E', industryValue: 'Electrical' });
      fixture.detectChanges();

      const distributorService = TestBed.inject(DistributorService);
      const searchDistributorsSpy = jest.spyOn(distributorService, 'searchDistributors').mockReturnValue(of({} as any));

      component.loadDistributors({
        skip: 50,
        take: 20,
      } as any);
      fixture.detectChanges();

      expect(searchDistributorsSpy).toHaveBeenCalledWith('GB', '12345', 5, ['E'], 3, 20);
    });

    it('should empty list and set total count to 0 on error', () => {
      const fixture = TestBed.createComponent(AddDistributorComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.zipCodeControl.setValue('12345');
      component.distanceControl.setValue({ description: '5 miles', distance: 5 });
      component.industryControl.setValue({ industryKey: 'E', industryValue: 'Electrical' });
      fixture.detectChanges();

      const distributorService = TestBed.inject(DistributorService);
      jest
        .spyOn(distributorService, 'searchDistributors')
        .mockReturnValue(throwError(new HttpErrorResponse({ status: 401 })));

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
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        let translatedValue;
        switch (key) {
          case `${featureScopeName}.addDistributors.within1Mile`:
            translatedValue = '1 mile';
            break;
          case `${featureScopeName}.addDistributors.within5Miles`:
            translatedValue = '5 miles';
            break;
          case `${featureScopeName}.addDistributors.within10Miles`:
            translatedValue = '10 miles';
            break;
          case `${featureScopeName}.addDistributors.within15Miles`:
            translatedValue = '15 miles';
            break;
          case `${featureScopeName}.addDistributors.within20Miles`:
            translatedValue = '20 miles';
            break;
          case `${featureScopeName}.addDistributors.within50Miles`:
            translatedValue = '50 miles';
            break;
          case `${featureScopeName}.addDistributors.within100Miles`:
            translatedValue = '100 miles';
            break;
          case `${featureScopeName}.addDistributors.within150Miles`:
            translatedValue = '150 miles';
            break;
          case `${featureScopeName}.addDistributors.within200Miles`:
            translatedValue = '200 miles';
            break;
          case `${featureScopeName}.addDistributors.within350Miles`:
            translatedValue = '350 miles';
            break;
          case `${featureScopeName}.addDistributors.within500Miles`:
            translatedValue = '500 miles';
            break;
        }

        return translatedValue;
      });
      const fixture = TestBed.createComponent(AddDistributorComponent);
      fixture.detectChanges();

      const component = fixture.debugElement.query(By.css('#distanceSelect')).injector.get(NgSelectComponent);


      expect(component.ngOptions()[0].value().description).toEqual('1 mile');
      expect(component.ngOptions()[1].value().description).toEqual('5 miles');
      expect(component.ngOptions()[2].value().description).toEqual('10 miles');
      expect(component.ngOptions()[3].value().description).toEqual('15 miles');
      expect(component.ngOptions()[4].value().description).toEqual('20 miles');
      expect(component.ngOptions()[5].value().description).toEqual('50 miles');
      expect(component.ngOptions()[6].value().description).toEqual('100 miles');
      expect(component.ngOptions()[7].value().description).toEqual('150 miles');
      expect(component.ngOptions()[8].value().description).toEqual('200 miles');
      expect(component.ngOptions()[9].value().description).toEqual('350 miles');
      expect(component.ngOptions()[10].value().description).toEqual('500 miles');
    });
  });
});
