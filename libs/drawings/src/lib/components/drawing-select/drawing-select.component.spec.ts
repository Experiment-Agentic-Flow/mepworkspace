
import { async, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { FileUploadComponent, DrawingListComponent, DrawingsFacade, DrawingsConfig } from '@hcworkspace/drawings';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Input, Directive } from '@angular/core';

import { NgSelectModule, NgSelectComponent } from '@ng-select/ng-select';
import { DrawingSelectComponent } from '../drawing-select/drawing-select.component';
import { StateService } from '../../application-services/state.service';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';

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

describe('DrawingSelectComponent', () => {

  //let simpleDrawingSelect;
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        FormsModule,
        DevextremeTestDoublesModule,
        NgSelectModule
      ],
      declarations: [
        DrawingSelectComponent,
        MockComponent(FileUploadComponent),
        MockComponent(DrawingListComponent),
        BusyStubDirective,
        RouterLinkTestDoubleDirective],
      providers: [
        {
          provide: DrawingsFacade, useValue: {
            convertingDrawings$: of(),
            loaded$: of(),
            selectDrawing() { }
          }
        },
        { provide: DrawingsConfig, useValue: {} },
        { provide: StateService, useValue: {} }
      ]
    })
      .compileComponents();
    
  }));

  it('sortedDrawings$ should emit sorted list of drawings when subscribed to', () => {
    const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2, isPhysicalDrawing: true }, { id: 'drawing-2', order: 0, isPhysicalDrawing: true }, { id: 'drawing-3', order: 1, isPhysicalDrawing: true }]);
    drawingsFacade.selectedDrawing$ = <any>of({ id: 'drawing-1', order: 2 });

    const stateService: StateService = TestBed.get(StateService);
    stateService.selectedEstimateId$ = of('selected-estimate-id');

    const fixture = TestBed.createComponent(DrawingSelectComponent)
    fixture.detectChanges();
    const component = fixture.componentInstance;

    const emissions = [];
    component.sortedDrawings$.subscribe(v => emissions.push(v));

    expect(emissions).toEqual([[{ id: 'drawing-2', order: 0, isPhysicalDrawing: true }, { id: 'drawing-3', order: 1, isPhysicalDrawing: true }, { id: 'drawing-1', order: 2, isPhysicalDrawing: true }]]);
  });

  it('sortedDigitalDrawings$ should exclude drawings with no physical drawing attached', () => {

    const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2, isPhysicalDrawing: true }, { id: 'drawing-2', order: 0, isPhysicalDrawing: true }, { id: 'drawing-3', order: 1, isPhysicalDrawing: true }, { id: 'no drawing', order: 3, isPhysicalDrawing: false }]);
    drawingsFacade.selectedDrawing$ = <any>of({ id: 'drawing-1', order: 2 });

    const stateService: StateService = TestBed.get(StateService);
    stateService.selectedEstimateId$ = of('selected-estimate-id');

    const fixture = TestBed.createComponent(DrawingSelectComponent)
    fixture.detectChanges();
    const component = fixture.componentInstance;

    const emissions = [];
    component.sortedDigitalDrawings$.subscribe(v => emissions.push(v));

    expect(emissions).toEqual([[{ id: 'drawing-2', order: 0, isPhysicalDrawing: true }, { id: 'drawing-3', order: 1, isPhysicalDrawing: true }, { id: 'drawing-1', order: 2, isPhysicalDrawing: true }]]);

  });


  it('should select the first drawing on init', () => {
    const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2 }, { id: 'drawing-2', order: 0, isPhysicalDrawing: true }, { id: 'drawing-3', order: 1, isPhysicalDrawing: true }]);
    drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');
    drawingsFacade.selectedDrawing$ = of(null);

    const stateService: StateService = TestBed.get(StateService);
    stateService.selectedEstimateId$ = of('selected-estimate-id');


    const fixture = TestBed.createComponent(DrawingSelectComponent)
    fixture.componentInstance.showUploadDrawing = true;
    fixture.detectChanges();

    expect(drawingsFacade.selectDrawing).toHaveBeenCalledWith('drawing-2');
  });

  it('should not select the first drawing on init when one is already selected', () => {
    const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2, isPhysicalDrawing: true }, { id: 'drawing-2', order: 0, isPhysicalDrawing: true }, { id: 'drawing-3', order: 1, isPhysicalDrawing: true }]);
    drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');
    drawingsFacade.selectedDrawing$ = <any>of({ id: 'drawing-1', order: 2 });

    const stateService: StateService = TestBed.get(StateService);
    stateService.selectedEstimateId$ = of('selected-estimate-id');


    const fixture = TestBed.createComponent(DrawingSelectComponent)
    fixture.detectChanges();

    expect(drawingsFacade.selectDrawing).not.toHaveBeenCalled();
  });

  describe('Show upload drawing option', () => {

    it('should show the upload drawing option if the uploadDrawing input is true', () => {
  
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of({});
      drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');
      drawingsFacade.selectedDrawing$ = <any>of({});
    
      const stateService: StateService = TestBed.get(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      const fixture = TestBed.createComponent(DrawingSelectComponent);
    
      fixture.componentInstance.showUploadDrawing = true;
      fixture.detectChanges();

      const select = fixture.debugElement.query(By.css("#drawingSelect")).injector.get(NgSelectComponent);
      select.open();

      expect(fixture.debugElement.query(By.css("#upload-drawing"))).toBeTruthy();

    });

    it('should not show the upload drawing option if the uploadDrawing input is false', () => {

      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of({});
      drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');
      drawingsFacade.selectedDrawing$ = <any>of({});
    
      const stateService: StateService = TestBed.get(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      const fixture = TestBed.createComponent(DrawingSelectComponent);
    
      fixture.componentInstance.showUploadDrawing = false;
      fixture.detectChanges();

      const select = fixture.debugElement.query(By.css("#drawingSelect")).injector.get(NgSelectComponent);
      select.open();

      expect(fixture.debugElement.query(By.css("#upload-drawing"))).toBeNull();
    });
  });
});
