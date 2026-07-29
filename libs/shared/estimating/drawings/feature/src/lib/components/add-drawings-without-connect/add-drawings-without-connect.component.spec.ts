import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TextSearchApiService } from '@hcworkspace/shared/estimating/text-search/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { LinkEstimateWithoutProjectComponent } from '@hcworkspace/shared/estimating/estimates/feature';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AddDrawingsAutoRenameCheckboxComponent } from '../add-drawings-auto-rename-checkbox/add-drawings-auto-rename-checkbox.component';
import { DrawingFileUploaderComponent } from '../drawing-file-uploader/drawing-file-uploader.component';
import { AddDrawingsWithoutConnectComponent } from './add-drawings-without-connect.component';

describe('AddDrawingsWithoutConnectComponent', () => {
  let component: AddDrawingsWithoutConnectComponent;
  let fixture: ComponentFixture<AddDrawingsWithoutConnectComponent>;
  let drawingsFacade: DrawingsFacade;
  let textSearchApiService: TextSearchApiService;
  let estimatesApi: EstimatesApi;

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade, {
      uploadDrawings: jest.fn().mockResolvedValue(undefined),
      isAutoRenameEnabled: signal(true),
      runTitleBlockExtraction: signal(false),
    });

    textSearchApiService = MockService(TextSearchApiService, {
      isTextSearchEnabled: signal(false),
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: of({ id: 'selected_estimate_Id', name: 'selected_estimate' } as Estimate),
    });

    jest.spyOn(console, 'error').mockImplementation();

    await TestBed.configureTestingModule({
      declarations: [
        AddDrawingsWithoutConnectComponent,
        MockComponent(DrawingFileUploaderComponent),
        MockComponent(LinkEstimateWithoutProjectComponent),
        MockComponent(AddDrawingsAutoRenameCheckboxComponent),
      ],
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
        { provide: TextSearchApiService, useValue: textSearchApiService },
        { provide: EstimatesApi, useValue: estimatesApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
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
        {
          estimateId: 'selected_estimate_Id',
          autoRenameDrawings: true,
          autoRenamePrefix: '',
          autoRenameSuffix: '',
          storeFileTextData: false,
        }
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
          {
            estimateId: 'selected_estimate_Id',
            autoRenameDrawings: expected,
            autoRenamePrefix: undefined,
            autoRenameSuffix: undefined,
            storeFileTextData: false,
          }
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
        {
          estimateId: 'selected_estimate_Id',
          autoRenameDrawings: false,
          storeFileTextData: false,
        }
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

    it('should pass prefix and suffix values from signals when enabled', async () => {
      (drawingsFacade.runTitleBlockExtraction as any).set(true);
      (drawingsFacade.isAutoRenameEnabled as any).set(true);

      createComponent();

      component.autoRenamePrefix.set('PREFIX_');
      component.autoRenameSuffix.set('_SUFFIX');

      const file = new File([''], 'filename');
      await component.onFileUploaded(file);

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledWith(
        [{ blob: file, fileName: 'filename', connectFileId: null }],
        {
          estimateId: 'selected_estimate_Id',
          autoRenameDrawings: true,
          autoRenamePrefix: 'PREFIX_',
          autoRenameSuffix: '_SUFFIX',
          storeFileTextData: false,
        }
      );

      expect(component.autoRenamePrefix()).toBe('PREFIX_');
      expect(component.autoRenameSuffix()).toBe('_SUFFIX');
    });

    it('should pass empty prefix and suffix when extraction is disabled', async () => {
      (drawingsFacade.runTitleBlockExtraction as any).set(false);

      createComponent();

      const file = new File([''], 'filename');
      await component.onFileUploaded(file);

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledWith(
        [{ blob: file, fileName: 'filename', connectFileId: null }],
        {
          estimateId: 'selected_estimate_Id',
          autoRenameDrawings: false,
          storeFileTextData: false,
        }
      );
    });

    it('should pass storeFileTextData as true when textSearchApiService.isTextSearchEnabled emits true', async () => {
      jest.spyOn(textSearchApiService, 'isTextSearchEnabled').mockImplementation(signal(true));

      createComponent();

      const file = new File([''], 'filename');
      await component.onFileUploaded(file);

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledWith(
        [{ blob: file, fileName: 'filename', connectFileId: null }],
        {
          estimateId: 'selected_estimate_Id',
          autoRenameDrawings: false,
          storeFileTextData: true,
        }
      );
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
