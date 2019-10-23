import { async, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { FileUploadComponent, DrawingListComponent, DrawingsFacade, DrawingsConfig } from '@hcworkspace/drawings';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Input, Directive } from '@angular/core';

import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { DrawingSelectComponent } from '../drawing-select/drawing-select.component';
import { StateService } from '../../application-services/state.service';
import { FormsModule } from '@angular/forms';
import { of, BehaviorSubject } from 'rxjs';
import { By } from '@angular/platform-browser';
import { ManageDrawingsComponent } from '../manage-drawings/manage-drawings.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { take } from 'rxjs/operators';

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
        FeatureToggleModule,
        FormsModule,
        DevextremeTestDoublesModule,
        NgSelectModule
      ],
      declarations: [
        DrawingSelectComponent,
        MockComponent(ManageDrawingsComponent),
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
        {
          provide: StateService, useValue: {
            featureFlags$: of({})
          }
        }
      ]
    })
      .compileComponents();
  }));

  describe('NgOnInit', () => {

    it('sortedDrawings$ should emit sorted list of drawings when subscribed to', () => {
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2, isDigitalDrawing: true }, { id: 'drawing-2', order: 0, isDigitalDrawing: true }, { id: 'drawing-3', order: 1, isDigitalDrawing: true }]);
      drawingsFacade.selectedDrawing$ = <any>of({ id: 'drawing-1', order: 2 });

      const stateService: StateService = TestBed.get(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.physicalDrawings$ =  <any>of([]);


      const fixture = TestBed.createComponent(DrawingSelectComponent)
      fixture.detectChanges();
      const component = fixture.componentInstance;

      const emissions = [];
      component.sortedDrawings$.subscribe(v => emissions.push(v));

      expect(emissions).toEqual([[{ id: 'drawing-2', order: 0, isDigitalDrawing: true }, { id: 'drawing-3', order: 1, isDigitalDrawing: true }, { id: 'drawing-1', order: 2, isDigitalDrawing: true }]]);
    });

    it('sortedDrawings$ should emit a list of ONLY  physical drawings, if there are physical drawings and digital drawings associated with th estimate', () => {
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2, isDigitalDrawing: true }, { id: 'drawing-2', order: 0, isDigitalDrawing: true }, { id: 'drawing-3', order: 1, isDigitalDrawing: true }]);
      drawingsFacade.selectedDrawing$ = <any>of({ id: 'drawing-1', order: 2 });

      const stateService: StateService = TestBed.get(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.physicalDrawings$ =  <any>of([
        { id: 'pd1', name: 'physical drawing-1', code: '123456'},
        { id: 'pd2', name: 'physical drawing-2', code: '7891234'}, 
        { id: 'pd3', name: 'physical drawing-3', code: '456784112'}
      ]);

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      fixture.detectChanges();
      const component = fixture.componentInstance;

      const emissions = [];
      component.sortedDrawings$.subscribe(v => emissions.push(v));

      expect(emissions).toEqual([[
        { id: 'pd1', name: 'physical drawing-1', code: '123456'},
        { id: 'pd2', name: 'physical drawing-2', code: '7891234'}, 
        { id: 'pd3', name: 'physical drawing-3', code: '456784112'}
      ]]);
    });

    it('sortedDigitalDrawings$ should exclude drawings with no physical drawing attached', () => {
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2, isDigitalDrawing: true }, { id: 'drawing-2', order: 0, isDigitalDrawing: true }, { id: 'drawing-3', order: 1, isDigitalDrawing: true }, { id: 'no drawing', order: 3, isDigitalDrawing: false }]);
      drawingsFacade.selectedDrawing$ = <any>of({ id: 'drawing-1', order: 2 });

      const stateService: StateService = TestBed.get(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.physicalDrawings$ =  <any>of([]);

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      fixture.detectChanges();
      const component = fixture.componentInstance;

      const emissions = [];
      component.sortedDigitalDrawings$.subscribe(v => emissions.push(v));

      expect(emissions).toEqual([[{ id: 'drawing-2', order: 0, isDigitalDrawing: true }, { id: 'drawing-3', order: 1, isDigitalDrawing: true }, { id: 'drawing-1', order: 2, isDigitalDrawing: true }]]);
    });

    it('should select the first drawing on init', () => {
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2 }, { id: 'drawing-2', order: 0, isDigitalDrawing: true }, { id: 'drawing-3', order: 1, isDigitalDrawing: true }]);
      drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');
      drawingsFacade.selectedDrawing$ = of(null);
      
      const stateService: StateService = TestBed.get(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.physicalDrawings$ =  <any>of([]);

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      fixture.componentInstance.showUploadDrawing = true;
      fixture.detectChanges();

      expect(drawingsFacade.selectDrawing).toHaveBeenCalledWith('drawing-2');
    });

    it('should not select the first drawing on init when one is already selected', () => {
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2, isDigitalDrawing: true }, { id: 'drawing-2', order: 0, isDigitalDrawing: true }, { id: 'drawing-3', order: 1, isDigitalDrawing: true }]);
      drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');
      drawingsFacade.selectedDrawing$ = <any>of({ id: 'drawing-1', order: 2 });

      const stateService: StateService = TestBed.get(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      fixture.detectChanges();

      expect(drawingsFacade.selectDrawing).not.toHaveBeenCalled();
    });
   
  });

  describe('Show manage drawing option', () => {
    it('should display a manage drawings option when flagged to manageDrawings', () => {
      const stateService: StateService = TestBed.get(StateService);
      stateService.featureFlags$ = of({ TruEst_Drawings_PhysicalDrawingList: true });

      // Arrange
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = of(<any>[{ id: 'no-drawing', isDigitalDrawing: false}]);
      drawingsFacade.selectedDrawing$ = <any>of(null);

      const fixture = TestBed.createComponent(DrawingSelectComponent);
      const subject = fixture.componentInstance;
      const ngSelect = fixture.debugElement.query(By.directive(NgSelectComponent)).injector.get(NgSelectComponent);
      ngSelect.open();

      // Act
      subject.manageDrawings = false;
      fixture.detectChanges();

      // Assert
      let manageDrawingsOption = fixture.debugElement.nativeElement.querySelector("[data-test='manage-drawings-option']");
      expect(manageDrawingsOption).toBeFalsy();

      // Act
      subject.manageDrawings = true;
      fixture.detectChanges();

      // Assert
      manageDrawingsOption = fixture.debugElement.nativeElement.querySelector("[data-test='manage-drawings-option']");
      expect(manageDrawingsOption).toBeTruthy();
    });

    it('should display the manage drawing list when the manage drawing option has been clicked', () => {
      // Arrange
      const stateService: StateService = TestBed.get(StateService);
      stateService.featureFlags$ = of({ TruEst_Drawings_PhysicalDrawingList: true });

      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = of(<any>[{ id: 'no-drawing', isDigitalDrawing: false}]);
      drawingsFacade.selectedDrawing$ = <any>of(null);

      const fixture = TestBed.createComponent(DrawingSelectComponent);
      const subject = fixture.componentInstance;

      const select = fixture.debugElement.query(By.directive(NgSelectComponent)).injector.get(NgSelectComponent);
      select.open();

      subject.manageDrawings = true;
      fixture.detectChanges();

      // Act
      const manageDrawingsOption = fixture.debugElement.nativeElement.querySelector("[data-test='manage-drawings-option']");
      manageDrawingsOption.click();
      fixture.detectChanges();

      // Assert
      const manageDrawings = fixture.debugElement.query(By.css('mep-manage-drawings'));
      expect(manageDrawings).toBeTruthy();
    });

    it('should NOT display the manage drawing list when the popup is closed on focus lost', () => {
      // Arrange
      const stateService: StateService = TestBed.get(StateService);
      stateService.featureFlags$ = of({ TruEst_Drawings_PhysicalDrawingList: true });

      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = of(<any>[{ id: 'no-drawing', isDigitalDrawing: false}]);
      drawingsFacade.selectedDrawing$ = <any>of(null);

      const fixture = TestBed.createComponent(DrawingSelectComponent);
      fixture.componentInstance.showManageDrawings$.next(true);
      fixture.detectChanges();

      // Act
      const manageDrawingsPopup = fixture.debugElement.nativeElement.querySelector("[data-test='manage-drawings-popup']");
      manageDrawingsPopup.dispatchEvent(new Event('onHidden')); // Event that dxpop fires on focus lost
      fixture.detectChanges();

      // Assert
      const manageDrawings = fixture.debugElement.query(By.css('mep-manage-drawings'));
      expect(manageDrawings).toBeFalsy();
    });

    it('should NOT display a manage drawings option when the feature flag is disabled', () => {
      const stateService: StateService = TestBed.get(StateService);

      // Arrange
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = of(<any>[{ id: 'no-drawing', isDigitalDrawing: false}]);
      drawingsFacade.selectedDrawing$ = <any>of(null);

      const fixture = TestBed.createComponent(DrawingSelectComponent);
      const subject = fixture.componentInstance;
      const ngSelect = fixture.debugElement.query(By.directive(NgSelectComponent)).injector.get(NgSelectComponent);
      ngSelect.open();
      subject.manageDrawings = true;

      // Act
      stateService.featureFlags$ = of({ TruEst_Drawings_PhysicalDrawingList: false });
      fixture.detectChanges();

      // Assert
      const manageDrawingsOption = fixture.debugElement.nativeElement.querySelector("[data-test='manage-drawings-option']");
      expect(manageDrawingsOption).toBeFalsy();
    });

    it('should dispatch an action to save the updated estimate when savePhysicalDrawings is called', () => {
      // Arrange
      const stateService: StateService = TestBed.get(StateService);
      stateService.saveEstimate = jasmine.createSpy('saveEstimate');
      stateService.selectedEstimate$ = <any>of({ id: 'estimate-id' });
      const fixture = TestBed.createComponent(DrawingSelectComponent);
      const subject = fixture.componentInstance;

      // Act
      subject.savePhysicalDrawings([{ id: 'drawing-id' }]);

      // Assert
      expect(stateService.saveEstimate).toHaveBeenCalledWith({ id: 'estimate-id', physicalDrawings: [{ id: 'drawing-id' }] });
    });

    it('should close the manage drawings dialog when cancelPhysicalDrawings is called', () => {
      // Arrange
      const stateService: StateService = TestBed.get(StateService);
      stateService.featureFlags$ = of({ TruEst_Drawings_PhysicalDrawingList: true });
      
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = of(<any>[{ id: 'no-drawing', isDigitalDrawing: false}]);
      drawingsFacade.selectedDrawing$ = <any>of(null);
  
      const fixture = TestBed.createComponent(DrawingSelectComponent);
      fixture.componentInstance.showManageDrawings$.next(true);
      fixture.detectChanges();
      const subject = fixture.componentInstance;

      // Act
      subject.cancelPhysicalDrawings();

      // Assert
      fixture.componentInstance.showManageDrawings$.pipe(take(1)).subscribe(v => expect(v).toEqual(false));
    });
  });

  describe('Show upload drawing option', () => {

    describe('Physical drawings feature flag disabled', () => {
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

    describe('Physical drawings feature flag enabled', () => {
      it('should only show the upload drawing option when there are existing drawings uploaded', () => {
        const drawingsFacade = TestBed.get(DrawingsFacade);

        drawingsFacade.allDrawings$ = <any>new BehaviorSubject([{ isDigitalDrawing: false}]);
        drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');
        drawingsFacade.selectedDrawing$ = <any>of({});

        const stateService: StateService = TestBed.get(StateService);
        stateService.selectedEstimateId$ = of('selected-estimate-id');
        stateService.featureFlags$ = of({ TruEst_Drawings_PhysicalDrawingList: true });
        const fixture = TestBed.createComponent(DrawingSelectComponent);

        fixture.componentInstance.showUploadDrawing = true;
        fixture.detectChanges();

        const select = fixture.debugElement.query(By.css("#drawingSelect")).injector.get(NgSelectComponent);
        select.open();

        expect(fixture.debugElement.query(By.css("#upload-drawing"))).toBeFalsy();

        drawingsFacade.allDrawings$.next([{isDigitalDrawing: true }]);

        fixture.detectChanges();
        expect(fixture.debugElement.query(By.css("#upload-drawing"))).toBeTruthy();
      });
    });
  });
});