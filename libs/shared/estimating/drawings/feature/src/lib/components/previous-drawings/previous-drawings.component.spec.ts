import { signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { ProjectFilesSelectorComponent } from '@hcworkspace/shared/platform/project-files/feature';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupComponent, DxScrollViewComponent } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { PreviousDrawingsComponent } from './previous-drawings.component';

validateDevExtremeLicense();

describe('PreviousDrawingsComponent', () => {
  let component: PreviousDrawingsComponent;
  let fixture: ComponentFixture<PreviousDrawingsComponent>;
  let drawingsFacade: DrawingsFacade;
  let toastService: MepToastService;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;

  beforeEach(async () => {
    component = undefined;
    fixture = undefined;

    drawingsFacade = MockService(DrawingsFacade, {
      busy$: of(false),
      currentActiveAndInactiveDrawings: signal([]),
      editDrawingNameAndNumber: jest.fn(),
      editDrawingVersionText: jest.fn(),
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      exportDrawings: jest.fn().mockReturnValue(Promise.resolve()),
    });

    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    await TestBed.configureTestingModule({
      declarations: [
        PreviousDrawingsComponent,
        MockComponent(ProjectFilesSelectorComponent),
        MockComponent(DxPopupComponent),
        MockComponent(DxScrollViewComponent),
        MockComponent(MEPGridComponent),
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
        { provide: TranslocoService },
        { provide: MepToastService, useValue: toastService },
        { provide: SharedGraphicalTakeoffApi, useFactory: () => sharedGraphicalTakeoffApi },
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

  describe('downloadPreviousVersion', () => {
    it('should export selected drawings', fakeAsync(() => {
      createComponent();

      const cellData = {
        id: 'drawing-1',
        name: 'drawing name',
      } as Drawing;

      fixture.detectChanges();

      component.downloadPreviousVersion(cellData);
      fixture.detectChanges();
      tick(100);
      expect(sharedGraphicalTakeoffApi.exportDrawings).toHaveBeenCalledWith(['drawing-1'], undefined);
    }));

    it('should keep track of export in progress', fakeAsync(() => {
      let resolvePromise;
      const promise = new Promise<void>((resolve) => {
        resolvePromise = resolve;
      });
      (sharedGraphicalTakeoffApi.exportDrawings as jest.Mock).mockImplementation(() => promise);
      drawingsFacade.busy$ = of(false);

      createComponent();

      const drawing = {
        id: 'drawing-1',
        name: 'drawing name',
      } as Drawing;

      let isBusy = false;
      const sub = component.isBusy$.subscribe((busy) => {
        isBusy = busy;
      });

      try {
        tick();
        expect(isBusy).toBe(false);

        component.downloadPreviousVersion(drawing);
        expect(isBusy).toBe(true);

        tick();
        expect(isBusy).toBe(true);

        resolvePromise();
        tick();
        expect(isBusy).toBe(false);
      } finally {
        sub.unsubscribe();
      }
    }));

    it('should log error and reset progress', (done) => {
      (sharedGraphicalTakeoffApi.exportDrawings as jest.Mock).mockImplementation(() => Promise.reject());
      createComponent();

      const drawing = {
        id: 'drawing-1',
        name: 'drawing name',
      } as Drawing;

      component.downloadPreviousVersion(drawing);

      // asserting after timeout to let the promise reject
      setTimeout(() => {
        expect(toastService.error).toHaveBeenCalledWith('drawings.drawingExportError');
        component.isBusy$.pipe(take(1)).subscribe((isBusy) => {
          expect(isBusy).toBe(false);
          done();
        });
      });
    });
  });
});
