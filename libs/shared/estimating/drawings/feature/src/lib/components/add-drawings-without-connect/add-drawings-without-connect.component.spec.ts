import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AddDrawingsWithoutConnectComponent } from './add-drawings-without-connect.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';

describe('AddDrawingsWithoutConnectComponent', () => {
  let component: AddDrawingsWithoutConnectComponent;
  let fixture: ComponentFixture<AddDrawingsWithoutConnectComponent>;
  let drawingsFacade: DrawingsFacade;
  let estimatesApi: EstimatesApi;

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade, {
      uploadDrawings: jest.fn().mockResolvedValue(undefined),
      isAutoRenameEnabled: signal(true),
      runTitleBlockExtraction: signal(false),
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: of({ id: 'selected_estimate_Id', name: 'selected_estimate' } as Estimate),
    });

    await TestBed.configureTestingModule({
      declarations: [AddDrawingsWithoutConnectComponent],
      imports: [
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
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(AddDrawingsWithoutConnectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('uploadDrawings to Conversion', () => {
    it('should call uploadDrawings method of drawingsFacade when onFileUploaded is called', async () => {
      createComponent();

      const file = new File([''], 'filename');

      await component.onFileUploaded(file);

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalled();
    });

    it('should respect drawing extraction settings when runTitleBlockExtraction is enabled', async () => {
      (drawingsFacade.runTitleBlockExtraction as any).set(true);

      createComponent();

      const file = new File([''], 'filename');

      await component.onFileUploaded(file);

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledWith(
        [{ blob: file, fileName: 'filename', connectFileId: null }],
        'selected_estimate_Id',
        true
      );
    });

    for (const [aiRenameValue, expected] of [
      [true, false],
      [false, false],
    ]) {
      it(`should respect drawing extraction settings when runTitleBlockExtraction is enable and isAutoRenameEnabled is ${expected}`, async () => {
        (drawingsFacade.runTitleBlockExtraction as any).set(aiRenameValue);
        (drawingsFacade.isAutoRenameEnabled as any).set(expected);

        createComponent();

        const file = new File([''], 'filename');

        await component.onFileUploaded(file);

        expect(drawingsFacade.uploadDrawings).toHaveBeenCalledWith(
          [{ blob: file, fileName: 'filename', connectFileId: null }],
          'selected_estimate_Id',
          expected
        );
      });
    }

    it(`should sent false when runTitleBlockExtraction is disable, async `, async () => {
      (drawingsFacade.runTitleBlockExtraction as any).set(false);

      createComponent();

      const file = new File([''], 'filename');

      await component.onFileUploaded(file);

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledWith(
        [{ blob: file, fileName: 'filename', connectFileId: null }],
        'selected_estimate_Id',
        false
      );
    });

    it('should handle error when uploading file', async () => {
      createComponent();

      const file = new File([''], 'filename');

      (drawingsFacade.uploadDrawings as jest.Mock).mockRejectedValue('Error');

      await component.onFileUploaded(file);

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalled();
      expect(component.filesToUpload[0].uploadInProgress).toBe(false);
      expect(component.filesToUpload[0].uploadSuccessIcon).toBe(false);
    });
  });

  describe('auto-rename checkbox visibility', () => {
    it('should display auto-rename checkbox when drawing extraction is enabled', () => {
      jest.spyOn(drawingsFacade, 'runTitleBlockExtraction').mockImplementation(signal(true));
      createComponent();

      const checkbox = fixture.debugElement.nativeElement.querySelector('mep-add-drawings-auto-rename-checkbox');

      expect(checkbox).toBeTruthy();
    });

    it('should not display auto-rename checkbox when drawing extraction is disabled', () => {
      jest.spyOn(drawingsFacade, 'runTitleBlockExtraction').mockImplementation(signal(false));
      createComponent();

      const checkbox = fixture.debugElement.nativeElement.querySelector('mep-add-drawings-auto-rename-checkbox');

      expect(checkbox).toBeFalsy();
    });
  });
});
