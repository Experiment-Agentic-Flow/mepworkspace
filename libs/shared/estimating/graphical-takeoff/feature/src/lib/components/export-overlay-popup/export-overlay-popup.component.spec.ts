import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import {
  DxPopupTestDoubleComponent,
  DxTemplateTestDoubleDirective,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockDirective, MockService } from 'ng-mocks';
import { of } from 'rxjs/internal/observable/of';
import { StateService } from '../../application-services/state.service';
import { ExportOverlayPopupComponent } from './export-overlay-popup.component';

describe('ExportOverlayDialogComponent', () => {
  let component: ExportOverlayPopupComponent;
  let fixture: ComponentFixture<ExportOverlayPopupComponent>;

  beforeEach(async () => {
    const stateService = MockService(StateService, {
      downloadDrawingOverlay: () => {},
      downloadMultipleDrawingOverlays: () => {},
      isDownloadDrawingOverlayInProgress$: of(false),
    });
    spyOnAllFunctions(stateService);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ExportOverlayPopupComponent, DxPopupTestDoubleComponent, DxTemplateTestDoubleDirective, MockDirective(SpinnerDirective)],
      providers: [
        { provide: StateService, useValue: stateService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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
      component.onClickOverlay({ id: '123' });
      expect(component.selectedOverlays.size).toEqual(1);
    });

    it('should add the overlay id from the list if it does not exist', () => {
      component.selectedOverlays.clear();
      component.onClickOverlay({ id: '123' });
      component.onClickOverlay({ id: '456' });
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

  describe('exportSelectedOverlays', () => {
    it('should download the current selected overlay if only one selected', () => {
      const stateService = TestBed.inject(StateService);
      component.selectedOverlays = new Set(['5678']);
      component.overlays = [<any>{ id: '1234' }, { id: '5678' }];

      component.exportSelectedOverlays();

      expect(stateService.downloadDrawingOverlay).toHaveBeenCalledWith(<any>{ id: '5678' });
    });

    it('should download multiple overlays if multiple are selected', () => {
      const stateService = TestBed.inject(StateService);
      component.selectedOverlays = new Set(['5678', '1234']);
      component.overlays = [<any>{ id: '1234' }, { id: '5678' }];

      component.exportSelectedOverlays();

      expect(stateService.downloadMultipleDrawingOverlays).toHaveBeenCalledWith([<any>{ id: '1234' }, { id: '5678' }]);
    });
  });
});
