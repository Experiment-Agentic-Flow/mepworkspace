
import { async, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { FileUploadComponent, DrawingListComponent, DrawingsFacade, DrawingsConfig } from '@hcworkspace/drawings';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Input, Directive, Component, ViewChild, TemplateRef, ContentChild } from '@angular/core';

import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { DrawingSelectComponent } from '../drawing-select/drawing-select.component';
import { StateService } from '../../application-services/state.service';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';

@Component({
  template: `<ng-template [ngTemplateOutlet]="footerTemplateRef" </ng-template>`
})
export class DrawingSelectDoubleComponent {
  @ViewChild(DrawingSelectComponent) drawingSelectComponent: DrawingSelectComponent;
  @ContentChild(TemplateRef) footerTemplateRef: TemplateRef<any>;
}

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
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        NgSelectModule,
        FormsModule,
        DevextremeTestDoublesModule
      ],
      declarations: [
        DrawingSelectComponent,
        MockComponent(FileUploadComponent),
        MockComponent(DrawingListComponent),
        BusyStubDirective,
        //MockComponent(NgSelectComponent),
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
    drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2, isPhysicalDrawing:true }, { id: 'drawing-2', order: 0, isPhysicalDrawing:true }, { id: 'drawing-3', order: 1, isPhysicalDrawing:true }]);
    drawingsFacade.selectedDrawing$ = <any>of({ id: 'drawing-1', order: 2 });

    const stateService: StateService = TestBed.get(StateService);
    stateService.selectedEstimateId$ = of('selected-estimate-id');

    const fixture = TestBed.createComponent(DrawingSelectComponent)
    fixture.detectChanges();
    const component = fixture.componentInstance;

    const emissions = [];
    component.sortedDrawings$.subscribe(v => emissions.push(v));

    expect(emissions).toEqual([[{ id: 'drawing-2', order: 0, isPhysicalDrawing:true }, { id: 'drawing-3', order: 1, isPhysicalDrawing:true }, { id: 'drawing-1', order: 2, isPhysicalDrawing:true }]]);
  });

  it('sortedDigitalDrawings$ should exclude drawings with no physical drawing attached', () => {

    const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2, isPhysicalDrawing:true }, { id: 'drawing-2', order: 0, isPhysicalDrawing:true }, { id: 'drawing-3', order: 1, isPhysicalDrawing:true }, { id: 'no drawing', order: 3, isPhysicalDrawing: false }]);
    drawingsFacade.selectedDrawing$ = <any>of({ id: 'drawing-1', order: 2 });

    const stateService: StateService = TestBed.get(StateService);
    stateService.selectedEstimateId$ = of('selected-estimate-id');

    const fixture = TestBed.createComponent(DrawingSelectComponent)
    fixture.detectChanges();
    const component = fixture.componentInstance;

    const emissions = [];
    component.sortedDigitalDrawings$.subscribe(v => emissions.push(v));

    expect(emissions).toEqual([[{ id: 'drawing-2', order: 0, isPhysicalDrawing:true }, { id: 'drawing-3', order: 1, isPhysicalDrawing:true }, { id: 'drawing-1', order: 2, isPhysicalDrawing:true }]]);

  });


  it('should select the first drawing on init', () => {
    const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2 }, { id: 'drawing-2', order: 0, isPhysicalDrawing:true }, { id: 'drawing-3', order: 1, isPhysicalDrawing:true }]);
    drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');
    drawingsFacade.selectedDrawing$ = of(null);

    const stateService: StateService = TestBed.get(StateService);
    stateService.selectedEstimateId$ = of('selected-estimate-id');


    const fixture = TestBed.createComponent(DrawingSelectComponent)
    fixture.detectChanges();

    expect(drawingsFacade.selectDrawing).toHaveBeenCalledWith('drawing-2');
  });

  it('should not select the first drawing on init when one is already selected', () => {
    const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2, isPhysicalDrawing:true }, { id: 'drawing-2', order: 0, isPhysicalDrawing:true }, { id: 'drawing-3', order: 1, isPhysicalDrawing:true }]);
    drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');
    drawingsFacade.selectedDrawing$ = <any>of({ id: 'drawing-1', order: 2 });

    const stateService: StateService = TestBed.get(StateService);
    stateService.selectedEstimateId$ = of('selected-estimate-id');


    const fixture = TestBed.createComponent(DrawingSelectComponent)
    fixture.detectChanges();

    expect(drawingsFacade.selectDrawing).not.toHaveBeenCalled();
  });

  fit('should display a manage drawings option when the manageDrawings input is been set', () => {
    const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = of(<any>[{ id: 'no-drawing', isPhysicalDrawing: false}]);
    drawingsFacade.selectedDrawing$ = <any>of(null);
    
    const fixture = TestBed.createComponent(DrawingSelectComponent);
    const subject = fixture.componentInstance;
    const select = fixture.debugElement.query(By.directive(NgSelectComponent)).injector.get(NgSelectComponent);

    subject.manageDrawings = false;
    
    select.open();
    fixture.detectChanges();

    let manageDrawingsOption = fixture.debugElement.nativeElement.querySelector("[data-test='manage-drawings-link']");
    expect(manageDrawingsOption).toBeFalsy();

    subject.manageDrawings = true;
    fixture.detectChanges();

    manageDrawingsOption = fixture.debugElement.nativeElement.querySelector("[data-test='manage-drawings-link']");
    expect(manageDrawingsOption).toBeTruthy();
  });

  fit('should display the manage drawing popup when the manage drawing link is selected', () => {
    const fixture = TestBed.createComponent(DrawingSelectComponent);
    const subject = fixture.componentInstance;

    const manageDrawingPopup = fixture.debugElement.nativeElement.querySelector("[data-test='manage-drawings-popup']");
    console.log(manageDrawingPopup);
    expect(manageDrawingPopup).toBeTruthy();
  });
});