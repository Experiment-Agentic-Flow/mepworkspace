
import { async, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { FileUploadComponent, DrawingListComponent, DrawingsFacade, DrawingsConfig } from '@hcworkspace/drawings';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Input, Directive } from '@angular/core';

import { NgSelectComponent } from '@ng-select/ng-select';
import { DrawingSelectComponent } from '../drawing-select/drawing-select.component';
import { StateService } from '../../application-services/state.service';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';

@Directive({
  // tslint:disable-next-line:directive-selector
  selector: '[routerLink]'
})
class RouterLinkTestDoubleDirective {
  @Input() routerLink;
}

@Directive({ selector: '[mepBusy]' })
class BusyStubDirective {
  @Input() mepBusy;
  @Input() mepBusySize;
}

fdescribe('DrawingSelectComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        FormsModule,
        DevextremeTestDoublesModule
      ],
      declarations: [
        DrawingSelectComponent, 
        MockComponent(FileUploadComponent),
        MockComponent(DrawingListComponent),
        BusyStubDirective,
        MockComponent(NgSelectComponent),
        RouterLinkTestDoubleDirective],
        providers: [
          { provide: DrawingsFacade, useValue: {
            convertingDrawings$: of(),
            loaded$: of(),
            selectDrawing() {}
          } },
          { provide: DrawingsConfig, useValue: {} },
          { provide: StateService, useValue: {} }
        ]
    })
    .compileComponents();
  }));

  it('sortedDrawings$ should emit sorted list of drawings when subscribed to', () => {
    const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2 }, { id: 'drawing-2', order: 0 }, { id: 'drawing-3', order: 1 }]);

    const stateService: StateService = TestBed.get(StateService);
    stateService.selectedEstimateId$ = of('selected-estimate-id');

    const fixture = TestBed.createComponent(DrawingSelectComponent)
    fixture.detectChanges();
    const component = fixture.componentInstance;

    const emissions = [];
    component.sortedDrawings$.subscribe(v => emissions.push(v));

    const realDrawings = emissions[0].filter(drawing => drawing.id !== 'selected-estimate-id');

    expect(realDrawings).toEqual([{ id: 'drawing-2', order: 0 }, { id: 'drawing-3', order: 1 }, { id: 'drawing-1', order: 2 }]);
  });

  it('sortedDrawings$ should append drawing with estimate id', () => {
    const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2 }, { id: 'drawing-2', order: 0 }, { id: 'drawing-3', order: 1 }]);

    const stateService: StateService = TestBed.get(StateService);
    stateService.selectedEstimateId$ = of('selected-estimate-id');

    const fixture = TestBed.createComponent(DrawingSelectComponent)
    fixture.detectChanges();
    const component = fixture.componentInstance;

    const emissions = [];
    component.sortedDrawings$.subscribe(v => emissions.push(v));

    const lastDrawing = emissions[0][emissions[0].length -1];

    expect(lastDrawing).toEqual({ id: 'selected-estimate-id', name: 'No drawing' });
  });

  it('should select the first drawing on init', () => {
    const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2 }, { id: 'drawing-2', order: 0 }, { id: 'drawing-3', order: 1 }]);
    drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');

    const stateService: StateService = TestBed.get(StateService);
    stateService.selectedEstimateId$ = of('selected-estimate-id');


    const fixture = TestBed.createComponent(DrawingSelectComponent)
    fixture.detectChanges();

    expect(drawingsFacade.selectDrawing).toHaveBeenCalledWith('drawing-2');
  });
});
