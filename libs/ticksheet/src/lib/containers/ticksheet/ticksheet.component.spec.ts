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
import { Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ContentDataService } from '@hcworkspace/content-data';
import { MockComponent } from 'ng-mocks';
import { TakeoffTicksheetComponent } from '../../components/takeoff-ticksheet/takeoff-ticksheet.component';

@Component({ selector: 'mep-drawing-select', template: '' })
class MepDrawingSelectTestDoubleComponent {}

@Component({ selector: 'mep-ticksheet-totals', template: '' })
class MepTicksheetTotalsTestDoubleComponent {
  @Input() align;
}

@Component({ template: '' })
class FakeComponent {}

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
  let contentStub: ContentDataService;

  estimatesStub = <any> {
    selectedEstimates$: of(['123']),

  }
  takeoffFacadeStub = <any> {
    loaded$: of([]),
    allTakeoff$: of([]),
    canvasMetrics$: of([]),
    auditTrail$: of([]),
    loadAll(id: any) {},
    deleteAllTakeoffByIds(id: any, ids: any) {},
    saveTakeoff(id: any, model: TakeoffDataModel) {},
    drawingSelected() {},
    unloadTakeoff() {},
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

  contentStub = <any> {
    showTakeoffInstructions$(){},
    showScaleInstructions$(show: boolean) {}
  }

  beforeEach(async(() => {
    const routes: Routes = [
      { path: 'summary', component: FakeComponent }
    ];

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        DevextremeTestDoublesModule,
        RouterTestingModule.withRoutes(routes)
      ],
      declarations: [TicksheetComponent, MepDrawingSelectTestDoubleComponent,
        MepTicksheetTotalsTestDoubleComponent, 
        MockComponent(TakeoffTicksheetComponent),
        FakeComponent],
      providers: [
        DataPersistence,
        { provide: PersistConfigService, useValue: {} },
        { provide: TicksheetService, useClass: TickSheetStub},
        { provide: TakeoffFacade, useFactory: () => takeoffFacadeStub},
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub},
        { provide: EstimatesFacade, useFactory: () => estimatesStub},
        { provide: DomSanitizer, useClass: SanitizerStub},
        { provide: ToolsService, useClass: ToolsStub },
        {provide: DrawingsConfig, useValue: {}},
        { provide: ContentDataService, useValue: contentStub}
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

  it('should include the current drawing name as part of the secondary payload when saving the takeoff', () => {

    const facade: TakeoffFacade = TestBed.get(TakeoffFacade);
    const saveSpy = spyOn(facade, 'saveTakeoff');
    component.activeDrawing = { id: 'id', name: 'drawing-a' };

    component.onTicksheetDataEvent({});
    expect(saveSpy.calls.argsFor(0)[0].secondaryPayload.drawingName).toEqual('drawing-a');
  });
});
