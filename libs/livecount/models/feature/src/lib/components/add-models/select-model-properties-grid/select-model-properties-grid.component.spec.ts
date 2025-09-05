import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { SelectModelPropertiesGridComponent } from '../select-model-properties-grid/select-model-properties-grid.component';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { SelectModelPropertiesGridConfig } from './configuration/select-model-properties-grid.config';
import dxDataGrid, { ContentReadyEvent } from 'devextreme/ui/data_grid';
import { SelectModelPropertiesColumnDefinition } from './configuration/select-model-properties-grid-column-definition';
import { BehaviorSubject } from 'rxjs';
import { PropertyInfo, PropertyType } from '@hcworkspace/livecount/models/model';
import { AddModelDialogService } from '../../../services/add-model-dialog.service';
import { SimpleChange } from '@angular/core';

interface TestSubject {
  component: SelectModelPropertiesGridComponent;
  addModelDialogService: AddModelDialogService;
  translocoService: TranslocoService;
  selectModelPropertiesGridConfig: SelectModelPropertiesGridConfig;
  columnDefinitions: SelectModelPropertiesColumnDefinition;
}

let testSubject: Partial<TestSubject> = {};

describe(SelectModelPropertiesGridComponent.name, () => {
  const mepGridInstanceSpy: jest.Mocked<Partial<dxDataGrid<any, any>>> = {
    deselectAll: jest.fn(),
    updateDimensions: jest.fn()
  };
  const mepGridElementRefSpy: jest.Mocked<Partial<HTMLElement>> = {
    querySelectorAll: jest.fn(),
  };
  mepGridElementRefSpy.querySelectorAll.mockReturnValue([] as any);
  const mepGridMock: Partial<MEPGridComponent> = {
    dxGrid: { instance: mepGridInstanceSpy } as any,
    dxGridElementRef: { nativeElement: mepGridElementRefSpy as HTMLElement },
  };
  const translocoServiceSpy: jest.Mocked<Partial<TranslocoService>> = {
    translate: jest.fn(),
  };

  beforeEach(() => {
    testSubject.addModelDialogService = {
      allModelProperties$: new BehaviorSubject<PropertyInfo[]>([]),
      selectedModelProperties$: new BehaviorSubject<PropertyInfo[]>([]),
      setSelectedProperties: jest.fn(),
    } as any;

    testSubject.translocoService = translocoServiceSpy as any;
    testSubject.columnDefinitions = new SelectModelPropertiesColumnDefinition(translocoServiceSpy as any);
    testSubject.selectModelPropertiesGridConfig = new SelectModelPropertiesGridConfig(testSubject.columnDefinitions);
    testSubject.component = new SelectModelPropertiesGridComponent(
      testSubject.translocoService,
      testSubject.selectModelPropertiesGridConfig,
      testSubject.addModelDialogService
    );

    testSubject.component.mepGrid = mepGridMock as any;
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    beforeEach(() => {
      translocoServiceSpy.translate.mockReset();
    });

    it('should do the translation and set description text', () => {
      const expectedTranslation = 'Does not matter';
      translocoServiceSpy.translate.mockReturnValue(expectedTranslation);

      const _ = new SelectModelPropertiesGridComponent(
        translocoServiceSpy as any,
        testSubject.selectModelPropertiesGridConfig,
        testSubject.addModelDialogService as any
      );

      expect(translocoServiceSpy.translate).toHaveBeenCalledExactlyOnceWith(
        'modelsFeature.newModelList.selectProperties.description'
      );
    });
  });

  describe('OnInit', () => {
    it('should subscribe to allModelProperties$ and selectedModelProperties$ on init', () => {
      const properties: PropertyInfo[] = [
        { id: 'Assembly Code,Identity Data', name: 'Assembly Code', setName: 'Identity Data', type: PropertyType.StringValue },
        { id: 'Length,Other', name: 'Length', setName: 'Other', type: PropertyType.IntValue },
        { id: 'Width,Other', name: 'Width', setName: 'Other', type: PropertyType.IntValue },
      ];
      const selectedProperties: PropertyInfo[] = [
        { id: 'Assembly Code,Identity Data', name: 'Assembly Code', setName: 'Identity Data', type: PropertyType.StringValue },
      ];

      (testSubject.addModelDialogService.allModelProperties$ as BehaviorSubject<PropertyInfo[]>).next(properties);
      (testSubject.addModelDialogService.selectedModelProperties$ as BehaviorSubject<PropertyInfo[]>).next(
        selectedProperties
      );

      testSubject.component.mepGrid = {
        dxGrid: {
          instance: {
            selectRows: jest.fn(),
            refresh: jest.fn()
          }
        }
      } as any;

      // Act
      testSubject.component.ngOnInit();

      // Assert
      expect(testSubject.component.properties).toEqual(properties);
      expect(testSubject.component.selectedProperties).toEqual(selectedProperties);
      expect(testSubject.component.mepGrid?.dxGrid?.instance?.refresh).toHaveBeenCalled();
    });

    it('should configure grid options', () => {
      testSubject.component.properties = [{ id: '1', name: 'Property1', setName: 'Set1', type: PropertyType.IntValue }];
      (testSubject.component as any).configureGridOptions();

      expect(testSubject.component.gridOptions).toBeDefined();
      expect(testSubject.component.gridOptions.dataSource).toEqual(testSubject.component.properties);
    });
  });

  describe('onRowSelectionChanged', () => {
    let disableSelectionOnUnSelectedRowsSpy: jest.SpyInstance;
    let enableSelectionOnDisabledRowsSpy: jest.SpyInstance;

    beforeEach(() => {
      disableSelectionOnUnSelectedRowsSpy = jest.spyOn(
        testSubject.component as any,
        'disableSelectionOnUnSelectedRows'
      );
      enableSelectionOnDisabledRowsSpy = jest.spyOn(testSubject.component as any, 'enableSelectionOnDisabledRows');
    });

    it('should set the selected properties', () => {
      testSubject.component.selectedProperties = [];

      const propertiesToSet = [{ id: 'id1', name: 'name', setName: 'setName', type: PropertyType.StringValue }];
      testSubject.component[`onRowSelectionChanged`]({ selectedRowsData: propertiesToSet });
      const setSelectedPropertiesSpy = jest.spyOn(testSubject.addModelDialogService, 'setSelectedProperties');

      expect(testSubject.component.selectedProperties).toEqual(propertiesToSet);
      expect(disableSelectionOnUnSelectedRowsSpy).not.toHaveBeenCalled();
      expect(enableSelectionOnDisabledRowsSpy).toHaveBeenCalled();
      expect(setSelectedPropertiesSpy).toHaveBeenCalledWith(propertiesToSet);
    });

    it('should not call setSelectedProperties if the template is selected', () => {
      const propertiesToSet = [{ id: 'id1', name: 'name', setName: 'setName', type: PropertyType.StringValue }];
      testSubject.component.selectedProperties = propertiesToSet;

      
      testSubject.component[`onRowSelectionChanged`]({ selectedRowsData: propertiesToSet });
      const setSelectedPropertiesSpy = jest.spyOn(testSubject.addModelDialogService, 'setSelectedProperties');

      expect(setSelectedPropertiesSpy).not.toHaveBeenCalledWith(propertiesToSet);
    });

    it('should disable all unchecked row selection checkboxes, when maximum rows have been selected', fakeAsync(function (
      this: TestSubject
    ) {
      testSubject.component.selectedProperties = [];

      const propertiesToSet: PropertyInfo[] = Array.from(
        { length: testSubject.component[`maxProperties`] },
        (_, i) => ({
          id: `id${i}`,
          name: `name`,
          setName: 'setname',
          type: PropertyType.StringValue,
        })
      );
      testSubject.component[`onRowSelectionChanged`]({ selectedRowsData: propertiesToSet });
      tick(200);

      expect(testSubject.component.selectedProperties).toEqual(propertiesToSet);
      expect(disableSelectionOnUnSelectedRowsSpy).toHaveBeenCalled();
      expect(enableSelectionOnDisabledRowsSpy).not.toHaveBeenCalled();
    }));

    it('should enable all disabled row selection checkboxes, when a row is deselected post having maximum selection', fakeAsync(function (
      this: TestSubject
    ) {
      const maximumProperties: PropertyInfo[] = Array.from(
        { length: testSubject.component[`maxProperties`] },
        (_, i) => ({
          id: `id${i}`,
          name: `name`,
          setName: 'setname',
          type: PropertyType.StringValue,
        })
      );
      testSubject.component.selectedProperties = maximumProperties.map((x) => ({ ...x }));

      const propertiesToSet = maximumProperties.slice(1); // discard the first element and take the others
      testSubject.component[`onRowSelectionChanged`]({ selectedRowsData: propertiesToSet });
      tick(200);

      expect(testSubject.component.selectedProperties).toEqual(propertiesToSet);
      expect(disableSelectionOnUnSelectedRowsSpy).not.toHaveBeenCalled();
      expect(enableSelectionOnDisabledRowsSpy).toHaveBeenCalled();
    }));
  });

  describe('onContentReady', () => {
    let disableSelectionOnUnSelectedRowsSpy: jest.SpyInstance;

    beforeEach(() => {
      disableSelectionOnUnSelectedRowsSpy = jest.spyOn(
        testSubject.component as any,
        'disableSelectionOnUnSelectedRows'
      );
    });

    it('should not try to disable unselected properties if the selected properties is less than 40', () => {
      testSubject.component.selectedProperties = [];

      testSubject.component[`onContentReady`]({} as ContentReadyEvent);

      expect(disableSelectionOnUnSelectedRowsSpy).not.toHaveBeenCalled();
    });

    it('should disable all unchecked row selection checkboxes, when maximum rows have been selected', () => {
      testSubject.component.selectedProperties = Array.from(
        { length: testSubject.component[`maxProperties`] },
        (_, i) => ({
          id: `id${i}`,
          name: `name`,
          setName: 'setname',
          type: PropertyType.StringValue,
        })
      );

      testSubject.component[`onContentReady`]({} as ContentReadyEvent);

      expect(disableSelectionOnUnSelectedRowsSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnChanges', () => {
    it('should not call updateDimensions on the grid, if visibility is not being changed', () => {
      testSubject.component.ngOnChanges({});

      expect(mepGridInstanceSpy.updateDimensions).not.toHaveBeenCalled();
    });

    it('should not call updateDimensions on the grid, if visibility is changed but set to false', () => {
      testSubject.component.isVisible = false;

      testSubject.component.ngOnChanges({ isVisible: {} as SimpleChange });

      expect(mepGridInstanceSpy.updateDimensions).not.toHaveBeenCalled();
    });

    it('should call updateDimensions on the grid, if visibility is changed and set to true', () => {
      testSubject.component.isVisible = true;

      testSubject.component.ngOnChanges({ isVisible: {} as SimpleChange });

      expect(mepGridInstanceSpy.updateDimensions).toHaveBeenCalled();
    });
  });

  describe('cancelAddPropertiesModal', () => {
    it('should emit close event', () => {
      const closeEmitSpy = jest.spyOn(testSubject.component.close, 'emit');

      testSubject.component.cancelAddPropertiesModal();

      expect(closeEmitSpy).toHaveBeenCalled();
    });
  });

  describe('onContinueToMapQuantities', () => {
    it('should emit continue event with the selected properties', () => {
      const continueEmitSpy = jest.spyOn(testSubject.component.continue, 'emit');

      testSubject.component.onContinueToMapQuantities();

      expect(continueEmitSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should emit a value on the observable used to unsubscribe all subscriptions', () => {
      const nextCall = jest.spyOn(testSubject.component[`unsubscribe$`], 'next');
      const completeCall = jest.spyOn(testSubject.component[`unsubscribe$`], 'complete');

      testSubject.component.ngOnDestroy();

      expect(nextCall).toHaveBeenCalled();
      expect(completeCall).toHaveBeenCalled();
    });
  });
});
