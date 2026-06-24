import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoDirective, TranslocoTestingModule } from '@jsverse/transloco';
import { DxContextMenuModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockComponent, MockModule, MockService, ngMocks } from 'ng-mocks';
import { FeatureFlags } from '../../../../../../../drawings-flags';
import { ExportDrawingsComponent } from '../../../export-drawings/export-drawings.component';
import { RestoreDrawingComponent } from '../../../restore-drawing/restore-drawing.component';
import { DrawingsPageCardVersionsComponent } from './drawings-page-card.versions.component';

validateDevExtremeLicense();

describe('DrawingsPageCardVersionsComponent', () => {
  let component: DrawingsPageCardVersionsComponent;
  let fixture: ComponentFixture<DrawingsPageCardVersionsComponent>;
  let drawingsFacade: DrawingsFacade;
  let estimatesApi: EstimatesApi;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(async () => {
    component = undefined;
    fixture = undefined;

    drawingsFacade = MockService(DrawingsFacade, {
      currentActiveAndInactiveDrawings: signal([{ id: 'active-version-1', versionNumber: 1 }] as Drawing[]),
      refreshDrawings: jest.fn(),
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId: signal('estimate-1'),
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: jest.fn().mockReturnValue(signal(false)),
    });

    await TestBed.configureTestingModule({
      imports: [
        DrawingsPageCardVersionsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(DrawingsPageCardVersionsComponent, {
        set: {
          imports: [
            MockModule(DxContextMenuModule),
            MockComponent(ExportDrawingsComponent),
            IconButtonComponent,
            MockComponent(RestoreDrawingComponent),
            TranslocoDirective,
          ],
        },
      })
      .compileComponents();
  });

  function createComponent(activeVersionId: string = 'active-version-1', detectChanges = true) {
    fixture = TestBed.createComponent(DrawingsPageCardVersionsComponent);
    fixture.componentRef.setInput('activeVersionId', activeVersionId);
    component = fixture.componentInstance;
    if (detectChanges) {
      fixture.detectChanges();
    }
    return component;
  }

  describe('currentDrawing', () => {
    it('should return the drawing whose id matches activeVersionId', () => {
      const targetDrawing = { id: 'active-version-1', versionNumber: 3 } as Drawing;
      jest
        .spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings')
        .mockImplementation(signal([{ id: 'd2-v1', versionNumber: 1 }, targetDrawing] as Drawing[]));

      createComponent('active-version-1');

      expect(component.currentDrawing()).toBe(targetDrawing);
    });

    it('should return undefined when no drawing matches activeVersionId', () => {
      jest
        .spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings')
        .mockImplementation(signal([{ id: 'd1-v1', versionNumber: 1 }] as Drawing[]));

      createComponent('non-existent-id', false);

      expect(component.currentDrawing()).toBeUndefined();
    });
  });

  describe('previousDrawings', () => {
    it('should include previous version of the active version sorted by version number', () => {
      jest.spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings').mockImplementation(
        signal([
          { id: 'd1-v1', versionNumber: 1, activeVersionId: 'd1-v3' },
          { id: 'd1-v2', versionNumber: 2, activeVersionId: 'd1-v3' },
          { id: 'd1-v3', versionNumber: 3, activeVersionId: undefined },
          { id: 'd2-v1', versionNumber: 1, activeVersionId: 'd2-v2' },
          { id: 'd2-v2', versionNumber: 2, activeVersionId: undefined },
        ] as Drawing[])
      );

      createComponent('d1-v3');

      expect(component.previousDrawings()).toEqual([
        { id: 'd1-v2', versionNumber: 2, activeVersionId: 'd1-v3' },
        { id: 'd1-v1', versionNumber: 1, activeVersionId: 'd1-v3' },
      ]);
    });

    it('should return an empty array when no previous drawings exist for the active version', () => {
      jest
        .spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings')
        .mockImplementation(signal([{ id: 'd1-v1', versionNumber: 1, activeVersionId: undefined }] as Drawing[]));

      createComponent('d1-v1');

      expect(component.previousDrawings()).toEqual([]);
    });

    it('should exclude drawings belonging to a different active version', () => {
      jest.spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings').mockImplementation(
        signal([
          { id: 'd1-v1', versionNumber: 1, activeVersionId: 'd1-v2' },
          { id: 'd1-v2', versionNumber: 2, activeVersionId: undefined },
          { id: 'd2-v1', versionNumber: 1, activeVersionId: 'd2-v2' },
        ] as Drawing[])
      );

      createComponent('d1-v2');

      expect(component.previousDrawings()).toEqual([{ id: 'd1-v1', versionNumber: 1, activeVersionId: 'd1-v2' }]);
    });
  });

  describe('versionOptions', () => {
    it('should return the current drawing followed by previous drawings when current drawing has a version number', () => {
      const currentDrawing = { id: 'd1-v2', versionNumber: 2, activeVersionId: undefined } as Drawing;
      const previousDrawing = { id: 'd1-v1', versionNumber: 1, activeVersionId: 'd1-v2' } as Drawing;
      jest
        .spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings')
        .mockImplementation(signal([previousDrawing, currentDrawing]));

      createComponent('d1-v2');

      expect(component.versionOptions()).toEqual([currentDrawing, previousDrawing]);
    });

    it('should return an empty array when the current drawing has no version number', () => {
      jest
        .spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings')
        .mockImplementation(signal([{ id: 'd1-v1', versionNumber: undefined }] as Drawing[]));

      createComponent('d1-v1');

      expect(component.versionOptions()).toEqual([]);
    });
  });

  describe('version dropdown', () => {
    it('should render the version dropdown when the current drawing has more than one version', () => {
      jest
        .spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings')
        .mockImplementation(signal([{ id: 'active-version-1', versionNumber: 2 }] as Drawing[]));

      createComponent('active-version-1');

      expect(fixture.debugElement.query(By.css('[data-test-id="drawing-page-card-version-toggle"]'))).not.toBeNull();
    });

    it('should not render the version dropdown when the current drawing only has one version', () => {
      jest
        .spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings')
        .mockImplementation(signal([{ id: 'active-version-1', versionNumber: 1 }] as Drawing[]));

      createComponent('active-version-1');

      expect(fixture.debugElement.query(By.css('[data-test-id="drawing-page-card-version-toggle"]'))).toBeNull();
    });
  });

  describe('restoreDrawingVersionEnabled', () => {
    it('should read the restore version feature flag', () => {
      createComponent();

      expect(featureFlagsApi.getFlagStatus).toHaveBeenCalledWith(FeatureFlags.TruEst_LC_2DCanvas_RestoreVersion);
      expect(component.restoreDrawingVersionEnabled()).toBe(false);
    });

    it('should be true when the feature flag is enabled', () => {
      featureFlagsApi = MockService(FeatureFlagsApi, {
        getFlagStatus: jest.fn().mockReturnValue(signal(true)),
      });
      TestBed.overrideProvider(FeatureFlagsApi, { useFactory: () => featureFlagsApi });

      createComponent();

      expect(component.restoreDrawingVersionEnabled()).toBe(true);
    });
  });

  describe('download drawing panel', () => {
    it('should not render mep-export-drawings when drawingToDownload is undefined', () => {
      createComponent();

      expect(fixture.debugElement.query(By.css('mep-export-drawings'))).toBeNull();
    });

    it('should render mep-export-drawings for the drawing to download when drawingToDownload is set', () => {
      const drawing = { id: 'prev-drawing' } as Drawing;
      createComponent();
      component.drawingToDownload.set(drawing);
      fixture.detectChanges();

      const exportEl = fixture.debugElement.query(By.css('mep-export-drawings'));
      expect(exportEl).not.toBeNull();
      expect(ngMocks.input(exportEl, 'drawings')).toEqual([drawing]);
    });

    it('should clear drawingToDownload when the export dialog is done', () => {
      createComponent();
      component.drawingToDownload.set({ id: 'prev-drawing' } as Drawing);
      fixture.detectChanges();

      ngMocks.output(fixture.debugElement.query(By.css('mep-export-drawings')), 'done').emit();

      expect(component.drawingToDownload()).toBeUndefined();
    });
  });

  describe('restore drawing panel', () => {
    it('should not render mep-restore-drawing when drawingToRestore is undefined', () => {
      createComponent();

      expect(fixture.debugElement.query(By.css('mep-restore-drawing'))).toBeNull();
    });

    it('should render mep-restore-drawing when drawingToRestore is set', () => {
      createComponent();
      component.drawingToRestore.set({ id: 'prev-drawing' } as Drawing);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('mep-restore-drawing'))).not.toBeNull();
    });

    it('should bind currentDrawing and previousDrawing inputs to mep-restore-drawing', () => {
      const activeDrawing = { id: 'active-version-1', versionNumber: 1 } as Drawing;
      const previousDrawing = { id: 'prev-drawing' } as Drawing;
      jest.spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings').mockImplementation(signal([activeDrawing]));

      createComponent('active-version-1');
      component.drawingToRestore.set(previousDrawing);
      fixture.detectChanges();

      const restoreEl = fixture.debugElement.query(By.css('mep-restore-drawing'));
      expect(ngMocks.input(restoreEl, 'currentDrawing')).toBe(activeDrawing);
      expect(ngMocks.input(restoreEl, 'previousDrawing')).toBe(previousDrawing);
    });
  });

  describe('onRestoreDrawingComplete', () => {
    it('should clear drawingToRestore', () => {
      createComponent();
      component.drawingToRestore.set({ id: 'prev-drawing' } as Drawing);

      component.onRestoreDrawingComplete();

      expect(component.drawingToRestore()).toBeUndefined();
    });

    it('should refresh drawings for the selected estimate', () => {
      createComponent();

      component.onRestoreDrawingComplete();

      expect(drawingsFacade.refreshDrawings).toHaveBeenCalledWith('estimate-1');
    });
  });

  describe('onCancelRestoreDrawing', () => {
    it('should clear drawingToRestore', () => {
      createComponent();
      component.drawingToRestore.set({ id: 'prev-drawing' } as Drawing);

      component.onCancelRestoreDrawing();

      expect(component.drawingToRestore()).toBeUndefined();
    });
  });
});
