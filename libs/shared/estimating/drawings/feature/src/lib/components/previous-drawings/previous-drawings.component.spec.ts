import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { ProjectFilesSelectorComponent } from '@hcworkspace/shared/platform/project-files/feature';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupComponent, DxScrollViewComponent } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockComponent, MockModule, MockService, ngMocks } from 'ng-mocks';
import { of } from 'rxjs';
import { ExportDrawingsComponent } from '../export-drawings/export-drawings.component';
import { RestoreDrawingComponent } from '../restore-drawing/restore-drawing.component';
import { PreviousDrawingsComponent } from './previous-drawings.component';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

validateDevExtremeLicense();

describe('PreviousDrawingsComponent', () => {
  let component: PreviousDrawingsComponent;
  let fixture: ComponentFixture<PreviousDrawingsComponent>;
  let drawingsFacade: DrawingsFacade;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(async () => {
    component = undefined;
    fixture = undefined;

    drawingsFacade = MockService(DrawingsFacade, {
      busy$: of(false),
      currentActiveAndInactiveDrawings: signal([]),
      editDrawingNameAndNumber: jest.fn(),
      editDrawingVersionText: jest.fn(),
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: jest.fn().mockReturnValue(signal(false)),
    });

    await TestBed.configureTestingModule({
      declarations: [
        PreviousDrawingsComponent,
        MockComponent(ExportDrawingsComponent),
        MockComponent(RestoreDrawingComponent),
        MockComponent(DxPopupComponent),
        MockComponent(DxScrollViewComponent),
        MockComponent(MEPGridComponent),
        MockComponent(ProjectFilesSelectorComponent),
      ],
      imports: [
        MockModule(SharedUserInterfaceMepSpinnerModule),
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
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function createComponent(activeVersionId: string = 'active-version-1') {
    fixture = TestBed.createComponent(PreviousDrawingsComponent);
    fixture.componentRef.setInput('activeVersionId', activeVersionId);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  describe('currentDrawing', () => {
    it('should return the drawing whose id matches activeVersionId', () => {
      const targetDrawing = { id: 'active-version-1', versionNumber: 3 } as Drawing;
      jest.spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings').mockImplementation(
        signal([
          { id: 'd2-v1', versionNumber: 1 },
          targetDrawing,
        ] as Drawing[])
      );

      createComponent('active-version-1');

      expect(component.currentDrawing()).toBe(targetDrawing);
    });

    it('should return undefined when no drawing matches activeVersionId', () => {
      jest.spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings').mockImplementation(
        signal([{ id: 'd1-v1', versionNumber: 1 }] as Drawing[])
      );

      createComponent('non-existent-id');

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
      jest.spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings').mockImplementation(
        signal([
          { id: 'd1-v1', versionNumber: 1, activeVersionId: undefined },
        ] as Drawing[])
      );

      createComponent('d1-v1');

      expect(component.previousDrawings()).toEqual([]);
    });

    it('should exclude drawings belonging to a different active version', () => {
      jest.spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings').mockImplementation(
        signal([
          { id: 'd1-v1', versionNumber: 1, activeVersionId: 'd1-v2' },
          { id: 'd2-v1', versionNumber: 1, activeVersionId: 'd2-v2' },
        ] as Drawing[])
      );

      createComponent('d1-v2');

      expect(component.previousDrawings()).toEqual([
        { id: 'd1-v1', versionNumber: 1, activeVersionId: 'd1-v2' },
      ]);
    });
  });

  describe('setDrawingNumberText', () => {
    it('should save new drawing number text', () => {
      createComponent().setDrawingNumberText(
        {
          id: 'drawing-id',
          name: 'old drawing name',
          numberText: 'old-number-text',
        } as Drawing,
        'new-number-text'
      );

      expect(drawingsFacade.editDrawingNameAndNumber).toHaveBeenCalledWith(
        'drawing-id',
        'old drawing name',
        'old drawing name',
        'new-number-text',
        'old-number-text'
      );
    });
  });

  describe('setDrawingName', () => {
    it('should save new drawing name', () => {
      createComponent().setDrawingName(
        {
          id: 'drawing-id',
          name: 'old drawing name',
          numberText: 'old-number-text',
        } as Drawing,
        'new drawing name'
      );

      expect(drawingsFacade.editDrawingNameAndNumber).toHaveBeenCalledWith(
        'drawing-id',
        'new drawing name',
        'old drawing name',
        'old-number-text',
        'old-number-text'
      );
    });
  });

  describe('setDrawingVersionText', () => {
    it('should save new drawing version text', () => {
      createComponent().setDrawingVersionText(
        {
          id: 'drawing-id',
          versionText: 'old-version-text',
        } as Drawing,
        'new-version-text'
      );

      expect(drawingsFacade.editDrawingVersionText).toHaveBeenCalledWith(
        'drawing-id',
        'new-version-text',
        'old-version-text'
      );
    });
  });

  describe('restoreDrawing', () => {
    it('should set drawingToRestore to the given drawing', () => {
      const drawing = { id: 'drawing-id' } as Drawing;

      createComponent().restoreDrawing(drawing);

      expect(component.drawingToRestore()).toBe(drawing);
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
      const activeDrawing = { id: 'active-version-1' } as Drawing;
      const previousDrawing = { id: 'prev-drawing' } as Drawing;
      jest.spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings').mockImplementation(
        signal([activeDrawing])
      );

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

    it('should emit previousDrawingRestored', () => {
      createComponent();
      const emitSpy = jest.spyOn(component.previousDrawingRestored, 'emit');

      component.onRestoreDrawingComplete();

      expect(emitSpy).toHaveBeenCalled();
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

  describe('restore button', () => {
    const previousDrawing = { id: 'prev-drawing', versionNumber: 1, activeVersionId: 'active-version-1' } as Drawing;

    it('should not render restore button when restoreDrawingVersionEnabled is false', () => {
      jest.spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings').mockImplementation(
        signal([previousDrawing])
      );

      createComponent();

      expect(fixture.debugElement.query(By.css('button.restore'))).toBeNull();
    });

    describe('when restoreDrawingVersionEnabled is true', () => {
      beforeEach(() => {
        featureFlagsApi = MockService(FeatureFlagsApi, {
          getFlagStatus: jest.fn().mockReturnValue(signal(true)),
        });
        TestBed.overrideProvider(FeatureFlagsApi, { useFactory: () => featureFlagsApi });
      });

      it('should render restore button when restoreDrawingVersionEnabled is true', () => {
        jest.spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings').mockImplementation(
          signal([previousDrawing])
        );

        createComponent();

        expect(fixture.debugElement.query(By.css('button.restore'))).not.toBeNull();
      });

      it('should set drawingToRestore to the clicked drawing when restore button is clicked', () => {
        jest.spyOn(drawingsFacade, 'currentActiveAndInactiveDrawings').mockImplementation(
          signal([previousDrawing])
        );

        createComponent();
        fixture.debugElement.query(By.css('button.restore')).nativeElement.click();
        fixture.detectChanges();

        expect(component.drawingToRestore()).toBe(previousDrawing);
      });
    });
  });
});
