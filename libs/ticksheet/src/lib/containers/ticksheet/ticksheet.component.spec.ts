import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TicksheetComponent } from './ticksheet.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DrawingsConfig, DrawingsFacade } from '@hcworkspace/drawings';
import { PersistConfigService, TicksheetService, EstimatesFacade, ToolsService, TakeoffFacade, TakeoffDataModel } from '@hcworkspace/persist';
import { DomSanitizer } from '@angular/platform-browser';
import { of } from 'rxjs';
import { DataPersistence } from '@nrwl/nx';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Component, Input } from '@angular/core';

@Component({ selector: 'mep-drawing-select', template: '' })
class MepDrawingSelectTestDoubleComponent {}

@Component({ selector: 'mep-ticksheet-totals', template: '' })
class MepTicksheetTotalsTestDoubleComponent {
  @Input() align;
}

@Component({ selector: 'mep-takeoff-ticksheet', template: '' })
class MepTakeoffTicksheetTestDoubleComponent {
  @Input() activeDrawing;
  @Input() activeAuditTrail;
  @Input() enableOST;
  @Input() currencyCode;
}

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
  //let ConfigureStub: ConfigureMaterialFacade;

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
    unloadTakeoff() {}
  }

  drawingFacadeStub = <any> {
    loaded$: of([]),
    loadAll() {},
    allDrawingScales$: of([]),
    selectedDrawing$: of([]),
    selectedScale$: of({}),
    suggestedScale$: of({}),
    loadAllScales() {},
    editDrawingScale(drawingId: string, newScale: any, oldScale: any) {}
  }
  // ConfigureStub = <any> {
  //   loadedFlat$: of([]),
  //   allConfigureFlat$: of([]),
  //   allConfigureMaterialFlat$: of([]),
  //   allConfigureMaterialParts$: of([]),
  //   selectedSystemMaterial$: of({}),
  //   loadedConfigureMaterialParts$: of([]),
  //   takeoffItemPricing$: of([]),
  //   unloadPricing() {},
  //   loadAllFlat() {},
  //   createNewItem(item) {},
  //   selectConfigureMaterial(id) {}
  // }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        DevextremeTestDoublesModule
      ],
      declarations: [TicksheetComponent, MepDrawingSelectTestDoubleComponent,
        MepTicksheetTotalsTestDoubleComponent, MepTakeoffTicksheetTestDoubleComponent],
      providers: [
        DataPersistence,
        { provide: PersistConfigService, useValue: {} },
        { provide: TicksheetService, useClass: TickSheetStub},
        { provide: TakeoffFacade, useFactory: () => takeoffFacadeStub},
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub},
        { provide: EstimatesFacade, useFactory: () => estimatesStub},
        { provide: DomSanitizer, useClass: SanitizerStub},
        { provide: ToolsService, useClass: ToolsStub },
       // { provide: ConfigureMaterialFacade, useValue: ConfigureStub},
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
