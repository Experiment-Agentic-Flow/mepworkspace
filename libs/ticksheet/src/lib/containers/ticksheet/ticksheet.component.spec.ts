import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TicksheetComponent } from './ticksheet.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DxDataGridModule, DxSelectBoxModule, DxTextBoxModule, DxPopupModule, DxFormModule, DxButtonModule, DxListModule } from 'devextreme-angular';
import { DrawingsModule, DrawingsConfig, DrawingsFacade } from '@hcworkspace/drawings';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { TakeoffTicksheetComponent, TicksheetTotalsComponent } from '@hcworkspace/ticksheet';
import { NewItemComponent } from '../../components/new-item/new-item.component';
import { SearchItemComponent } from '../../components/search-item/search-item.component';
import { PersistConfigService, TicksheetService, EstimatesFacade, ToolsService, ConfigureMaterialFacade, lineItemsReducer, tickSheetInitialState as lineItemsInitialState, TakeoffFacade, TakeoffDataModel } from '@hcworkspace/persist';
import { DomSanitizer } from '@angular/platform-browser';
import { of, Observable } from 'rxjs';
import { StoreModule } from '@ngrx/store';
import { DataPersistence } from '@nrwl/nx';
import { provideMockActions } from '@ngrx/effects/testing';
import { EffectsModule } from '@ngrx/effects';

class TickSheetStub {
  getMockItems() {
    return null;
  }
  getMockSizes() {
    return null;
  }
  getConfiguredMaterials(id) {
    return null;
  }
}


class SanitizerStub {

}

class ToolsStub {
  buildSimpleCommand() {};
  buildAddTakeoffCommand() {};
}

describe('TicksheetComponent', () => {
  let component: TicksheetComponent;
  let fixture: ComponentFixture<TicksheetComponent>;
  let takeoffFacadeStub: TakeoffFacade;
  let drawingFacadeStub: DrawingsFacade;
  let estimatesStub: EstimatesFacade;
  let ConfigureStub: ConfigureMaterialFacade;
  let actions: Observable<any>;
  estimatesStub = <any> {
    selectedEstimates$: of(['123']),

  }
  takeoffFacadeStub = <any> {
    loaded$: of([]),
    allTakeoff$: of([]),
    loadAll(id: any) {},
    deleteAllTakeoffByIds(id: any, ids: any) {},
    saveTakeoff(id: any, model: TakeoffDataModel) {},
    drawingSelected() {},

  }

  drawingFacadeStub = <any> {
    loaded$: of([]),
    loadAll() {},
    allDrawingScales$: of([]),
    selectedDrawings$: of([]),
    selectedScale$: of({}),
    suggestedScale$: of({}),
    loadAllScales() {},
    editDrawingScale(drawingId: string, newScale: any, oldScale: any) {}
  }
  ConfigureStub = <any> {
    loadedFlat$: of([]),
    allConfigureFlat$: of([]),
    allConfigureMaterialFlat$: of([]),
    allConfigureMaterialParts$: of([]),
    selectedSystemMaterial$: of({}),
    loadedConfigureMaterialParts$: of([]),
    takeoffItemPricing$: of([]),
    unloadPricing() {},
    loadAllFlat() {},
    createNewItem(item) {},
    selectConfigureMaterial(id) {}
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        DxDataGridModule,
        DxSelectBoxModule,
        DrawingsModule,
        DxTextBoxModule,
        NgSelectModule,
        DxPopupModule,
        FormsModule,
        DxFormModule,
        DxButtonModule,
        DxListModule,
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        StoreModule.forFeature('lineItems', lineItemsReducer, { initialState: lineItemsInitialState })
      ],
      declarations: [TicksheetComponent, TakeoffTicksheetComponent, TicksheetTotalsComponent, NewItemComponent, SearchItemComponent],
      providers: [
        DataPersistence,
        provideMockActions(() => actions),
        { provide: PersistConfigService, useValue: {} },
        { provide: TicksheetService, useClass: TickSheetStub},
        { provide: TakeoffFacade, useFactory: () => takeoffFacadeStub},
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub},
        { provide: EstimatesFacade, useFactory: () => estimatesStub},
        { provide: DomSanitizer, useClass: SanitizerStub},
        { provide: ToolsService, useClass: ToolsStub },
        { provide: ConfigureMaterialFacade, useValue: ConfigureStub},
        {provide: DrawingsConfig, useValue: {}}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TicksheetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
