import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { ProjectFilesSelectorComponent } from '@hcworkspace/shared/platform/project-files/feature';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupComponent, DxScrollViewComponent } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ExportDrawingsComponent } from '../export-drawings/export-drawings.component';
import { PreviousDrawingsComponent } from './previous-drawings.component';

validateDevExtremeLicense();

describe('PreviousDrawingsComponent', () => {
  let component: PreviousDrawingsComponent;
  let fixture: ComponentFixture<PreviousDrawingsComponent>;
  let drawingsFacade: DrawingsFacade;

  beforeEach(async () => {
    component = undefined;
    fixture = undefined;

    drawingsFacade = MockService(DrawingsFacade, {
      busy$: of(false),
      currentActiveAndInactiveDrawings: signal([]),
      editDrawingNameAndNumber: jest.fn(),
      editDrawingVersionText: jest.fn(),
    });

    await TestBed.configureTestingModule({
      declarations: [
        PreviousDrawingsComponent,
        MockComponent(ExportDrawingsComponent),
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
      providers: [{ provide: DrawingsFacade, useValue: drawingsFacade },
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
});
