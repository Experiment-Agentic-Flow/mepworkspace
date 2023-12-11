import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import {
  DxPopupTestDoubleComponent,
  DxTemplateTestDoubleDirective,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockDirective, MockService } from 'ng-mocks';
import { ExportService } from '../../services/export.service';
import { ExportOverlayPopupComponent } from './export-overlay-popup.component';

describe('ExportOverlayDialogComponent', () => {
  let component: ExportOverlayPopupComponent;
  let fixture: ComponentFixture<ExportOverlayPopupComponent>;

  let exportService: ExportService;

  beforeEach(async () => {
    exportService = MockService(ExportService);
    spyOnAllFunctions(exportService);
    (exportService.exportOverlay as jasmine.Spy).and.callFake(() => Promise.resolve());
    (exportService.exportMultipleOverlays as jasmine.Spy).and.callFake(() => Promise.resolve());

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [
        ExportOverlayPopupComponent,
        DxPopupTestDoubleComponent,
        DxTemplateTestDoubleDirective,
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: ExportService, useValue: exportService },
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

  describe('exportSelectedOverlays', () => {
    it('should download the current selected overlay if only one selected', () => {
      component.selectedOverlays = new Set(['5678']);
      component.overlays = [<any>{ id: '1234' }, { id: '5678' }];

      component.exportSelectedOverlays();

      expect(exportService.exportOverlay).toHaveBeenCalledWith(<any>{ id: '5678' });
    });

    it('should download multiple overlays if multiple are selected', () => {
      component.selectedOverlays = new Set(['5678', '1234']);
      component.overlays = [<any>{ id: '1234' }, { id: '5678' }];

      component.exportSelectedOverlays();

      expect(exportService.exportMultipleOverlays).toHaveBeenCalledWith([<any>{ id: '1234' }, { id: '5678' }]);
    });

    it('should track export in progress', fakeAsync(() => {
      let resolvePromise;
      const promise = new Promise<void>((resolve) => {
        resolvePromise = resolve;
      });
      (exportService.exportOverlay as jasmine.Spy).and.callFake(() => promise);

      component.selectedOverlays = new Set(['5678']);
      component.overlays = [<any>{ id: '1234' }, { id: '5678' }];

      expect(component.exportInProgress).toBe(false);

      component.exportSelectedOverlays();
      expect(component.exportInProgress).toBe(true);

      tick();
      expect(component.exportInProgress).toBe(true);

      resolvePromise();
      tick();
      expect(component.exportInProgress).toBe(false);
    }));

    it('should reset progress on error', fakeAsync(() => {
      let rejectPromise;
      const promise = new Promise<void>((_resolve, reject) => {
        rejectPromise = reject;
      });
      (exportService.exportOverlay as jasmine.Spy).and.callFake(() => promise);

      component.selectedOverlays = new Set(['5678']);
      component.overlays = [<any>{ id: '1234' }, { id: '5678' }];

      expect(component.exportInProgress).toBe(false);

      component.exportSelectedOverlays();
      expect(component.exportInProgress).toBe(true);

      tick();
      expect(component.exportInProgress).toBe(true);

      spyOn(console, 'error');

      rejectPromise('😢');
      tick();
      expect(component.exportInProgress).toBe(false);

      expect(console.error).toHaveBeenCalledWith('😢');
    }));
  });
});
