import { fakeAsync, tick } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { SelectModelPropertiesGridComponent } from '../select-model-properties-grid/select-model-properties-grid.component';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { SelectModelPropertiesGridConfig } from './configuration/select-model-properties-grid.config';
import dxDataGrid from 'devextreme/ui/data_grid';
import { StateService } from '../../../application-services/state.service';
import { SelectModelPropertiesColumnDefinition } from './configuration/select-model-properties-grid-column-definition';
import { Subject } from 'rxjs';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';

interface TestSubject {
  component: SelectModelPropertiesGridComponent;
  stateService: StateService;
  translocoService: TranslocoService;
  selectModelPropertiesGridConfig: SelectModelPropertiesGridConfig;
  columnDefinitions: SelectModelPropertiesColumnDefinition;
}

describe(SelectModelPropertiesGridComponent.name, () => {
  const mepGridDeselectAllSpy = jasmine.createSpyObj<dxDataGrid<any, any>>(['deselectAll']);
  const mepGridElementRefSpy = jasmine.createSpyObj<HTMLElement>(['querySelectorAll']);
  mepGridElementRefSpy.querySelectorAll.and.returnValue([] as any);
  const mepGridMock: Partial<MEPGridComponent> = {
    dxGrid: { instance: mepGridDeselectAllSpy } as any,
    dxGridElementRef: { nativeElement: mepGridElementRefSpy },
  };
  const translocoServiceSpy = jasmine.createSpyObj<TranslocoService>(['translate']);
  const stateServiceSpy = jasmine.createSpyObj<StateService>(['model3DProperties$']);

  beforeEach(function (this: TestSubject) {
    this.translocoService = translocoServiceSpy;
    this.columnDefinitions = new SelectModelPropertiesColumnDefinition(translocoServiceSpy);
    this.selectModelPropertiesGridConfig = new SelectModelPropertiesGridConfig(this.columnDefinitions);
    this.stateService = stateServiceSpy;
    this.component = new SelectModelPropertiesGridComponent(
      this.stateService,
      this.translocoService,
      this.selectModelPropertiesGridConfig
    );

    this.component.mepGrid = mepGridMock as any;
  });

  describe('constructor', () => {
    beforeEach(() => {
      translocoServiceSpy.translate.calls.reset();
    });

    it('should do the translation and set description text', function (this: TestSubject) {
      const expectedTranslation = 'Does not matter';
      translocoServiceSpy.translate.and.returnValue(expectedTranslation);

      const _ = new SelectModelPropertiesGridComponent(
        stateServiceSpy,
        translocoServiceSpy,
        this.selectModelPropertiesGridConfig
      );

      expect(translocoServiceSpy.translate).toHaveBeenCalledOnceWith(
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

    it('should setup subscription to get 3D model properties', fakeAsync(function(this: TestSubject) {
        const gridConfigurationSpy = spyOn(this.component as any, `configureGridOptions`).and.callThrough();
        this.component.properties = [];
        this.component.ngOnInit();
        
        const propertiesToEmit: PropertyInfo[] = [ { id: 'id', name: 'name', setName: 'setName', type: 'type' } ];
        expect(gridConfigurationSpy).not.toHaveBeenCalled();
        modelsPropertiesSubject.next(propertiesToEmit)
        tick();

        expect(this.component.properties).toEqual(propertiesToEmit);
        expect(gridConfigurationSpy).toHaveBeenCalled();
    }));

    it('gridoptions onSelectedChanged should trigger the private method onRowSelectionChanged', fakeAsync(function(this: TestSubject) {
        const rowSelectMethodSpy = spyOn(this.component, 'onRowSelectionChanged');
        spyOn(this.component as any, `configureGridOptions`).and.callThrough();
        this.component.properties = [];
        this.component.ngOnInit();
        const propertiesToEmit: PropertyInfo[] = [ { id: 'id', name: 'name', setName: 'setName', type: 'type' } ];
        modelsPropertiesSubject.next(propertiesToEmit)
        tick();

        this.component.gridOptions.onSelectionChanged({ selectedRowsData: [] } as any);

        expect(rowSelectMethodSpy).toHaveBeenCalled();
    }));
  });

  describe('onRowSelectionChanged', () => {
    let disableSelectionOnUnSelectedRowsSpy: jasmine.Spy;
    let enableSelectionOnDisabledRowsSpy: jasmine.Spy;

    beforeEach(function(this: TestSubject) {
        disableSelectionOnUnSelectedRowsSpy = spyOn(this.component as any, 'disableSelectionOnUnSelectedRows').and.callThrough();
        enableSelectionOnDisabledRowsSpy = spyOn(this.component as any, 'enableSelectionOnDisabledRows').and.callThrough();
    });

    it('should set the selected properties', function(this: TestSubject) {
        this.component.selectedProperties = [];

        const propertiesToSet = [ { id: 'id1', name: 'name', setName: 'setName', type: 'type' } ];
        this.component[`onRowSelectionChanged`]({ selectedRowsData: propertiesToSet });

        expect(this.component.selectedProperties).toEqual(propertiesToSet);
        expect(disableSelectionOnUnSelectedRowsSpy).not.toHaveBeenCalled();
        expect(enableSelectionOnDisabledRowsSpy).not.toHaveBeenCalled();
    });

    it('should disable all unchecked row selection checkboxes, when maximum rows have been selected', fakeAsync(function(this: TestSubject){
        this.component.selectedProperties = [];

        const propertiesToSet: PropertyInfo[] = Array.from(
            { length: this.component[`maxProperties`] },
            (_, i) => ({
                id: `id${i}`,
                name: `name`,
                setName: 'setname',
                type: 'type'
            }));
        this.component[`onRowSelectionChanged`]({ selectedRowsData: propertiesToSet });
        tick(200);

        expect(this.component.selectedProperties).toEqual(propertiesToSet);
        expect(disableSelectionOnUnSelectedRowsSpy).toHaveBeenCalled();
        expect(enableSelectionOnDisabledRowsSpy).not.toHaveBeenCalled();
    }));

    it('should enable all disabled row selection checkboxes, when a row is deselected post having maximum selection', fakeAsync(function(this: TestSubject){
        const maximumProperties: PropertyInfo[] = Array.from(
            { length: this.component[`maxProperties`] },
            (_, i) => ({
                id: `id${i}`,
                name: `name`,
                setName: 'setname',
                type: 'type'
            }));
        this.component.selectedProperties = maximumProperties.map(x => ({ ...x }));

        const propertiesToSet = maximumProperties.slice(1); // discard the first element and take the others
        this.component[`onRowSelectionChanged`]({ selectedRowsData: propertiesToSet });
        tick(200);

        expect(this.component.selectedProperties).toEqual(propertiesToSet);
        expect(disableSelectionOnUnSelectedRowsSpy).not.toHaveBeenCalled();
        expect(enableSelectionOnDisabledRowsSpy).toHaveBeenCalled();
    }));
  });

  describe('cancelAddPropertiesModal', () => {
    it('should emit close event', function(this: TestSubject) {
        const closeEmitSpy = spyOn(this.component.close, 'emit');

        this.component.cancelAddPropertiesModal();

        expect(closeEmitSpy).toHaveBeenCalled();
    });
  });

  describe('onContinueToMapQuantities', () => {
    it('should emit continue event with the selected properties', function(this: TestSubject) {
        const continueEmitSpy = spyOn(this.component.continue, 'emit');
        const properties = [ { id: 'id', name: 'name', setName: 'setName', type: 'type' } ];
        this.component.selectedProperties = properties;

        this.component.onContinueToMapQuantities();

        expect(continueEmitSpy).toHaveBeenCalledWith(properties);
    });
  });

  describe('reset', () => {
    beforeEach(function(this: TestSubject) {
        this.component.mepGrid = mepGridMock as any;
        this.component.selectedProperties = [ { id: 'id', name: 'name', setName: 'setName', type: 'type' } ];
        mepGridDeselectAllSpy.deselectAll.calls.reset();
    });

    it('should clear the selected properties and unselect all the checkboxes', function(this: TestSubject) {
        const uncheckAllCheckboxesSpy = spyOn(this.component as any, 'uncheckAllCheckboxes').and.callThrough();

        this.component.reset();

        expect(this.component.selectedProperties).toEqual([]);
        expect(uncheckAllCheckboxesSpy).toHaveBeenCalled();
        expect(mepGridDeselectAllSpy.deselectAll).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should emit a value on the observable used to unsubscribe all subscriptions', function(this: TestSubject) {
        const nextCall = spyOn(this.component[`unsubscribe$`], 'next').and.callThrough();
        const completeCall = spyOn(this.component[`unsubscribe$`], 'complete').and.callThrough();

        this.component.ngOnDestroy();
        
        expect(nextCall).toHaveBeenCalled();
        expect(completeCall).toHaveBeenCalled();
    });
  });
});
