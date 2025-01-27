import { fakeAsync, tick } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { SelectModelPropertiesGridComponent } from '../select-model-properties-grid/select-model-properties-grid.component';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { SelectModelPropertiesGridConfig } from './configuration/select-model-properties-grid.config';
import dxDataGrid from 'devextreme/ui/data_grid';
import { StateService } from '../../../application-services/state.service';
import { SelectModelPropertiesColumnDefinition } from './configuration/select-model-properties-grid-column-definition';
import { of, Subject } from 'rxjs';
import { AdditionalPsets, PropertyInfo } from '@hcworkspace/livecount/models/model';
import { getPropertiesForAdditionalPSet } from '@hcworkspace/livecount/models/data-access';

interface TestSubject {
  component: SelectModelPropertiesGridComponent;
  stateService: StateService;
  translocoService: TranslocoService;
  selectModelPropertiesGridConfig: SelectModelPropertiesGridConfig;
  columnDefinitions: SelectModelPropertiesColumnDefinition;
}

let testSubject: Partial<TestSubject> = {};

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
  const stateServiceSpy: Partial<StateService> = {
    'model3DProperties$': of()
  };

  beforeEach(() => {
    testSubject.translocoService = translocoServiceSpy as any;
    testSubject.columnDefinitions = new SelectModelPropertiesColumnDefinition(translocoServiceSpy as any);
    testSubject.selectModelPropertiesGridConfig = new SelectModelPropertiesGridConfig(testSubject.columnDefinitions);
    testSubject.stateService = stateServiceSpy as any;
    testSubject.component = new SelectModelPropertiesGridComponent(
      testSubject.stateService,
      testSubject.translocoService,
      testSubject.selectModelPropertiesGridConfig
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
        stateServiceSpy as StateService,
        translocoServiceSpy as any,
        testSubject.selectModelPropertiesGridConfig
      );

      expect(translocoServiceSpy.translate).toHaveBeenCalledExactlyOnceWith(
        'modelsFeature.newModelList.selectProperties.description'
      );
    });
  });

  describe('OnInit', () => {
    const modelsPropertiesSubject = new Subject<PropertyInfo[]>();
    beforeEach(function(this: TestSubject){
        stateServiceSpy.model3DProperties$ = modelsPropertiesSubject;
    });

    afterAll(() => modelsPropertiesSubject.complete())

    it('should setup subscription to get 3D model properties', fakeAsync(() => {
        const gridConfigurationSpy = jest.spyOn(testSubject.component as any, `configureGridOptions`);
        testSubject.component.properties = [];
        testSubject.component.ngOnInit();
        
        const propertiesToEmit: PropertyInfo[] = [ { id: 'id', name: 'name', setName: 'setName', type: 'type' } ];
        expect(gridConfigurationSpy).not.toHaveBeenCalled();
        modelsPropertiesSubject.next(propertiesToEmit)
        tick();

        expect(testSubject.component.properties.sort((a, b) => a.id.localeCompare(b.id))).toEqual(
          propertiesToEmit.concat(
            [
              ...getPropertiesForAdditionalPSet(AdditionalPsets.ReferenceObject),
              ...getPropertiesForAdditionalPSet(AdditionalPsets.PresentationLayers),
              ...getPropertiesForAdditionalPSet(AdditionalPsets.Product),
            ]
          ).sort((a, b) => a.id.localeCompare(b.id))
        );
        expect(gridConfigurationSpy).toHaveBeenCalled();
    }));

    it('gridoptions onSelectedChanged should trigger the private method onRowSelectionChanged', fakeAsync(() => {
        const rowSelectMethodSpy = jest.spyOn(testSubject.component, 'onRowSelectionChanged');
        jest.spyOn(testSubject.component as any, `configureGridOptions`);
        testSubject.component.properties = [];
        testSubject.component.ngOnInit();
        const propertiesToEmit: PropertyInfo[] = [ { id: 'id', name: 'name', setName: 'setName', type: 'type' } ];
        modelsPropertiesSubject.next(propertiesToEmit)
        tick();

        testSubject.component.gridOptions.onSelectionChanged({ selectedRowsData: [] } as any);

        expect(rowSelectMethodSpy).toHaveBeenCalled();
    }));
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

        expect(continueEmitSpy).toHaveBeenCalledWith(properties);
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
