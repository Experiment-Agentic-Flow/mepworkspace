import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import {
  DxPopupTestDoubleComponent,
  DxTemplateTestDoubleDirective,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockDirective, MockService } from 'ng-mocks';
import { ExportOverlayPopupComponent } from './export-overlay-popup.component';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedEstimatingGraphicalTakeoffFeatureApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

describe('ExportOverlayDialogComponent', () => {
  let component: ExportOverlayPopupComponent;
  let fixture: ComponentFixture<ExportOverlayPopupComponent>;

  beforeEach(async () => {
    const sharedEstimatingGraphicalTakeoffFeatureApiStub = MockService(SharedEstimatingGraphicalTakeoffFeatureApi, {
      exportOverlays(drawingOverlays: DrawingOverlay[]) {
        return Promise.resolve();
      },
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        ExportOverlayPopupComponent,
        DxPopupTestDoubleComponent,
        DxTemplateTestDoubleDirective,
        MockDirective(SpinnerDirective),
      ],
      providers: [
        {
          provide: SharedEstimatingGraphicalTakeoffFeatureApi,
          useFactory: () => sharedEstimatingGraphicalTakeoffFeatureApiStub,
        },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ExportOverlayPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get a result from exportOverlays', () => {
    let result = component.exportOverlays([]);
    expect(result).toBeDefined();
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
    jest.spyOn(component.closeClicked, 'emit');
    component.cancel();

    expect(component.closeClicked.emit).toHaveBeenCalled();
  });

  describe('exportSelectedOverlays', () => {
    it('should download overlays that are selected', () => {
      component.selectedOverlays = new Set(['5678', '1234']);
      component.overlays = [<any>{ id: '1234' }, { id: '5678' }];

      jest.spyOn(component, 'exportOverlays').mockImplementation(() => Promise.resolve());

      component.exportSelectedOverlays();

      expect(component.exportOverlays).toHaveBeenCalledWith([<any>{ id: '1234' }, { id: '5678' }]);
    });

    it('should track export in progress', fakeAsync(() => {
      let resolvePromise;
      const promise = new Promise<void>((resolve) => {
        resolvePromise = resolve;
      });
      jest.spyOn(component, 'exportOverlays').mockImplementation(() => promise);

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
      flush();
    }));

    it('should reset progress on error', fakeAsync(() => {
      let rejectPromise;
      const promise = new Promise<void>((_resolve, reject) => {
        rejectPromise = reject;
      });
      jest.spyOn(component, 'exportOverlays').mockImplementation(() => promise);
      jest.spyOn(console, 'error').mockImplementation();

      component.selectedOverlays = new Set(['5678']);
      component.overlays = [<any>{ id: '1234' }, { id: '5678' }];

      expect(component.exportInProgress).toBe(false);

      component.exportSelectedOverlays();
      expect(component.exportInProgress).toBe(true);

      tick();
      expect(component.exportInProgress).toBe(true);

      jest.spyOn(component, 'exportPromiseError');

      rejectPromise('😢');
      tick();
      expect(component.exportInProgress).toBe(false);

      expect(component.exportPromiseError).toHaveBeenCalledWith('😢');
      flush();
    }));
  });
});
