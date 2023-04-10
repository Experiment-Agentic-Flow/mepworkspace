import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';

import { ExportOverlayPopupComponent } from './export-overlay-popup.component';
import { of } from 'rxjs/internal/observable/of';
import { hot } from 'jasmine-marbles';
import { StatesOfUS } from '@hcworkspace/shared/legacy/utils-common';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';

describe('ExportOverlayDialogComponent', () => {
  let component: ExportOverlayPopupComponent;
  let fixture: ComponentFixture<ExportOverlayPopupComponent>;

  beforeEach(async () => {
    const stateServiceMock = MockService(StateService, {
      downloadDrawingOverlay: () => {},
      isDownloadDrawingOverlayInProgress$: of(false)
    });

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ExportOverlayPopupComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ExportOverlayPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  
  describe('ngOnInit', () => {
    it('should subscribe to isDownloadDrawingOverlayInProgress$ and set the exportInProgress property to its value', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isDownloadDrawingOverlayInProgress$ = of(true);

      component.ngOnInit();
      
      expect(component.exportInProgress).toBe(true);
    });
  });

  describe('onClickOverlay', () => {
    it('should remove the overlay id from the list if it exists', () => {
      component.selectedOverlays.add('123');
      component.selectedOverlays.add('456');
      component.onClickOverlay({ id: '123'});
      expect(component.selectedOverlays.size).toEqual(1);
    });

    it('should add the overlay id from the list if it does not exist', () => {
      component.selectedOverlays.clear();
      component.onClickOverlay({ id: '123'});
      component.onClickOverlay({ id: '456'});
      expect(component.selectedOverlays.size).toEqual(2);
    });
  });

  it('cancel() should emit on closeClicked', () => {
    spyOn(component.closeClicked, 'emit');
    component.cancel();

    expect(component.closeClicked.emit).toHaveBeenCalled();
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from all observables', () => {
      spyOn(component.unsubscribe$, 'next');
      const stateService = TestBed.inject(StateService);
      stateService.isDownloadDrawingOverlayInProgress$ = of(true);

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });

  describe('exportOverlay', () => {
    it('should download the current selected overlay', () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, "downloadDrawingOverlay");
      component.selectedOverlays = new Set(["5678"]);
      component.overlays = [<any>{id: "1234"}, {id: "5678"}]
    
      component.exportOverlay();

      expect(stateService.downloadDrawingOverlay).toHaveBeenCalledWith(<any>{id: "5678"});
    });
  });
});
