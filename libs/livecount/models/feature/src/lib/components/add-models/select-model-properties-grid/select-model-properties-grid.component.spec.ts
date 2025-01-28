import { fakeAsync, tick } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { SelectModelPropertiesGridComponent } from '../select-model-properties-grid/select-model-properties-grid.component';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { SelectModelPropertiesGridConfig } from './configuration/select-model-properties-grid.config';
import dxDataGrid from 'devextreme/ui/data_grid';
import { SelectModelPropertiesColumnDefinition } from './configuration/select-model-properties-grid-column-definition';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { AdditionalPsets, PropertyInfo } from '@hcworkspace/livecount/models/model';
import { getPropertiesForAdditionalPSet } from '@hcworkspace/livecount/models/data-access';
import { AddModelDialogService } from '../../../add-model-dialog-services/add-model-dialog.service';
import { DxDataGridComponent } from 'devextreme-angular';

interface TestSubject {
  component: SelectModelPropertiesGridComponent;
  addModelDialogService: AddModelDialogService;
  translocoService: TranslocoService;
  selectModelPropertiesGridConfig: SelectModelPropertiesGridConfig;
  columnDefinitions: SelectModelPropertiesColumnDefinition;
}

let testSubject: Partial<TestSubject> = {};
let addModelDialogService: jest.Mocked<AddModelDialogService>;

describe(SelectModelPropertiesGridComponent.name, () => {
  const mepGridDeselectAllSpy: jest.Mocked<Partial<dxDataGrid<any, any>>> = {
    'deselectAll': jest.fn()
  };
  const mepGridElementRefSpy: jest.Mocked<Partial<HTMLElement>> = {
    'querySelectorAll': jest.fn()
  };
  mepGridElementRefSpy.querySelectorAll.mockReturnValue([] as any);
  const mepGridMock: Partial<MEPGridComponent> = {
    dxGrid: { instance: mepGridDeselectAllSpy } as any,
    dxGridElementRef: { nativeElement: mepGridElementRefSpy as HTMLElement },
  };
  const translocoServiceSpy: jest.Mocked<Partial<TranslocoService>> = {
    'translate': jest.fn()
  };
  const allModelProperties$ = new BehaviorSubject<PropertyInfo[]>([]);
  const selectedModelProperties$ = new BehaviorSubject<PropertyInfo[]>([]);
  const addModelDialogServiceMock = {
    setSelectedProperties: jest.fn(),
    allModelProperties$: allModelProperties$.asObservable(),
    selectedModelProperties$: selectedModelProperties$.asObservable(),
  } as unknown as jest.Mocked<AddModelDialogService>;

  beforeEach(() => {
    testSubject.translocoService = translocoServiceSpy as any;
    testSubject.columnDefinitions = new SelectModelPropertiesColumnDefinition(translocoServiceSpy as any);
    testSubject.selectModelPropertiesGridConfig = new SelectModelPropertiesGridConfig(testSubject.columnDefinitions);
    testSubject.addModelDialogService = addModelDialogServiceMock as any;
    testSubject.component = new SelectModelPropertiesGridComponent(
      testSubject.translocoService,
      testSubject.selectModelPropertiesGridConfig,
      testSubject.addModelDialogService,
    );

    testSubject.component.mepGrid = mepGridMock as any;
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
        testSubject.addModelDialogService as any,
      );

      expect(translocoServiceSpy.translate).toHaveBeenCalledExactlyOnceWith(
        'modelsFeature.newModelList.selectProperties.description'
      );
    });
  });

  describe('OnInit', () => {
    it('should initialize and set properties on ngOnInit', () => {
      // Arrange
      const properties: PropertyInfo[] = [{ id: '1', name: 'Property1', setName: 'Set1', type: 'string' }];
      const allModelProperties$ = new BehaviorSubject<PropertyInfo[]>(properties);
      testSubject.addModelDialogService.allModelProperties$ = allModelProperties$.asObservable();
      const gridConfigurationSpy = jest.spyOn(testSubject.component as any, `configureGridOptions`);
  
      // Act
      testSubject.component.ngOnInit();
  
      // Assert
      expect(testSubject.component.properties).toEqual(properties);
      expect(gridConfigurationSpy).toHaveBeenCalled();
    });
  
    it('should update selected properties and refresh grid on ngOnInit', () => {
      // Arrange
      const selectedProperties: PropertyInfo[] = [{ id: '1', name: 'Property1', setName: 'Set1', type: 'string' }];
      const selectedModelProperties$ = new BehaviorSubject<PropertyInfo[]>(selectedProperties);
      testSubject.component.mepGrid = {
        dxGrid: {
          instance: {
            selectRows: jest.fn(),
            refresh: jest.fn(),
          },
        },
      } as unknown as any;
      testSubject.addModelDialogService.selectedModelProperties$ = selectedModelProperties$.asObservable();
  
      // Act
      testSubject.component.ngOnInit();
  
      // Assert
      expect(testSubject.component.selectedProperties).toEqual(selectedProperties);
      const selectedPropertyIds = selectedProperties.map((property) => property.id);
      expect(testSubject.component.mepGrid.dxGrid.instance.selectRows).toHaveBeenCalledWith(selectedPropertyIds, false);
      expect(testSubject.component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    });
  });

  describe('onRowSelectionChanged', () => {
    let disableSelectionOnUnSelectedRowsSpy: jest.SpyInstance;
    let enableSelectionOnDisabledRowsSpy: jest.SpyInstance;

    beforeEach(() => {
        disableSelectionOnUnSelectedRowsSpy = jest.spyOn(testSubject.component as any, 'disableSelectionOnUnSelectedRows');
        enableSelectionOnDisabledRowsSpy = jest.spyOn(testSubject.component as any, 'enableSelectionOnDisabledRows');
    });

    it('should set the selected properties', () => {
        testSubject.component.selectedProperties = [];

        const propertiesToSet = [ { id: 'id1', name: 'name', setName: 'setName', type: 'type' } ];
        testSubject.component[`onRowSelectionChanged`]({ selectedRowsData: propertiesToSet });

        expect(testSubject.component.selectedProperties).toEqual(propertiesToSet);
        expect(disableSelectionOnUnSelectedRowsSpy).not.toHaveBeenCalled();
        expect(enableSelectionOnDisabledRowsSpy).toHaveBeenCalled();
    });

    it('should disable all unchecked row selection checkboxes, when maximum rows have been selected', fakeAsync(function(this: TestSubject){
        testSubject.component.selectedProperties = [];

        const propertiesToSet: PropertyInfo[] = Array.from(
            { length: testSubject.component[`maxProperties`] },
            (_, i) => ({
                id: `id${i}`,
                name: `name`,
                setName: 'setname',
                type: 'type'
            }));
        testSubject.component[`onRowSelectionChanged`]({ selectedRowsData: propertiesToSet });
        tick(200);

        expect(testSubject.component.selectedProperties).toEqual(propertiesToSet);
        expect(disableSelectionOnUnSelectedRowsSpy).toHaveBeenCalled();
        expect(enableSelectionOnDisabledRowsSpy).not.toHaveBeenCalled();
    }));

    it('should enable all disabled row selection checkboxes, when a row is deselected post having maximum selection', fakeAsync(function(this: TestSubject){
        const maximumProperties: PropertyInfo[] = Array.from(
            { length: testSubject.component[`maxProperties`] },
            (_, i) => ({
                id: `id${i}`,
                name: `name`,
                setName: 'setname',
                type: 'type'
            }));
        testSubject.component.selectedProperties = maximumProperties.map(x => ({ ...x }));

        const propertiesToSet = maximumProperties.slice(1); // discard the first element and take the others
        testSubject.component[`onRowSelectionChanged`]({ selectedRowsData: propertiesToSet });
        tick(200);

        expect(testSubject.component.selectedProperties).toEqual(propertiesToSet);
        expect(disableSelectionOnUnSelectedRowsSpy).not.toHaveBeenCalled();
        expect(enableSelectionOnDisabledRowsSpy).toHaveBeenCalled();
    }));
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
        const properties = [ { id: 'id', name: 'name', setName: 'setName', type: 'type' } ];
        testSubject.component.selectedProperties = properties;

        testSubject.component.onContinueToMapQuantities();

        expect(continueEmitSpy).toHaveBeenCalled();
        expect(testSubject.addModelDialogService.setSelectedProperties).toHaveBeenCalledWith(properties);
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
