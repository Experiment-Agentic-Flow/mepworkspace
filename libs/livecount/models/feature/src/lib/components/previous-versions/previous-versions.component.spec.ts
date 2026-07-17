import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ComponentRef, provideZoneChangeDetection } from '@angular/core';
import { PreviousVersionsComponent } from './previous-versions.component';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale } from '@jsverse/transloco-locale';
import { MockService } from 'ng-mocks';

const makeModel = (overrides: Partial<Model3D> = {}): Model3D => ({
  id: 'model-1',
  estimateId: 'estimate-1',
  customerId: 'customer-1',
  status: '0',
  groupingDefinition: [],
  selectedItemTypes: [],
  activeProperties: [],
  activeVersion: {
    connectVersionId: 'cv-1',
    connectFileId: 'cf-1',
    name: 'Active Model',
    versionNumber: 3,
    isModelConverted: true,
    uploadedAt: '2024-01-01',
    thumbnailPath: '',
  },
  versions: [],
  newestAvailableVersion: null,
  ...overrides,
});

const makeVersion = (
  overrides: Partial<{
    connectVersionId: string;
    connectFileId: string;
    name: string;
    versionNumber: number;
    isModelConverted: boolean;
    uploadedAt: string;
    versionText: string;
  }> = {}
) => ({
  connectVersionId: 'cv-2',
  connectFileId: 'cf-2',
  name: 'Version One',
  versionNumber: 2,
  isModelConverted: true,
  uploadedAt: '2024-06-01',
  ...overrides,
});

describe('PreviousVersionsComponent', () => {
  let fixture: ComponentFixture<PreviousVersionsComponent>;
  let component: PreviousVersionsComponent;
  let componentRef: ComponentRef<PreviousVersionsComponent>;
  let modelsFacade: jest.Mocked<ModelsFacade>;

  function createComponent(model: Model3D) {
    fixture = TestBed.createComponent(PreviousVersionsComponent);
    componentRef = fixture.componentRef;
    component = fixture.componentInstance;
    componentRef.setInput('model', model);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    jest.resetAllMocks();
    modelsFacade = MockService(ModelsFacade) as jest.Mocked<ModelsFacade>;
    modelsFacade.updateModelVersionField = jest.fn();

    await TestBed.configureTestingModule({
      imports: [
        PreviousVersionsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideZoneChangeDetection(),
        provideTranslocoLocale(),
        { provide: ModelsFacade, useValue: modelsFacade },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    createComponent(makeModel());
    expect(component).toBeTruthy();
  });

  describe('previousVersions', () => {
    it('should return empty array when model is null', () => {
      createComponent(null as unknown as Model3D);

      expect(component.previousVersions()).toEqual([]);
    });

    it('should return empty array when model has no versions', () => {
      createComponent(makeModel({ versions: [] }));

      expect(component.previousVersions()).toEqual([]);
    });

    it('should map versions with modelId and estimateId from the model', () => {
      const model = makeModel({
        id: 'model-1',
        estimateId: 'estimate-1',
        versions: [
          {
            connectVersionId: 'cv-1',
            connectFileId: 'cf-1',
            name: 'v1',
            versionNumber: 1,
            isModelConverted: true,
            uploadedAt: '2024-01-01',
          },
        ],
      });
      createComponent(model);

      const versions = component.previousVersions();
      expect(versions[0].modelId).toEqual('model-1');
      expect(versions[0].estimateId).toEqual('estimate-1');
    });

    it('should render versions in the order they are received', () => {
      const model = makeModel({
        versions: [
          {
            connectVersionId: 'cv-3',
            connectFileId: 'cf-3',
            name: 'v3',
            versionNumber: 3,
            isModelConverted: true,
            uploadedAt: '2024-03-01',
          },
          {
            connectVersionId: 'cv-2',
            connectFileId: 'cf-2',
            name: 'v2',
            versionNumber: 2,
            isModelConverted: true,
            uploadedAt: '2024-02-01',
          },
          {
            connectVersionId: 'cv-1',
            connectFileId: 'cf-1',
            name: 'v1',
            versionNumber: 1,
            isModelConverted: true,
            uploadedAt: '2024-01-01',
          },
        ],
      });
      createComponent(model);

      const versionNumbers = component.previousVersions().map((v) => v.versionNumber);
      expect(versionNumbers).toEqual([3, 2, 1]);
    });

    it('should preserve all version fields alongside the mapped modelId and estimateId', () => {
      const version = {
        connectVersionId: 'cv-1',
        connectFileId: 'cf-1',
        name: 'My Model',
        versionNumber: 2,
        isModelConverted: false,
        uploadedAt: '2024-06-01',
      };
      createComponent(makeModel({ versions: [version] }));

      const result = component.previousVersions()[0];
      expect(result.name).toEqual('My Model');
      expect(result.versionNumber).toEqual(2);
      expect(result.uploadedAt).toEqual('2024-06-01');
      expect(result.isModelConverted).toEqual(false);
    });
  });

  describe('DOM rendering', () => {
    it('should render one row per previous version', () => {
      const model = makeModel({
        versions: [
          {
            connectVersionId: 'cv-1',
            connectFileId: 'cf-1',
            name: 'v1',
            versionNumber: 1,
            isModelConverted: true,
            uploadedAt: '2024-01-01',
          },
          {
            connectVersionId: 'cv-2',
            connectFileId: 'cf-2',
            name: 'v2',
            versionNumber: 2,
            isModelConverted: true,
            uploadedAt: '2024-02-01',
          },
          {
            connectVersionId: 'cv-3',
            connectFileId: 'cf-3',
            name: 'v3',
            versionNumber: 3,
            isModelConverted: true,
            uploadedAt: '2024-03-01',
          },
        ],
      });
      createComponent(model);

      const rows = fixture.debugElement.queryAll(By.css('[data-testid="previous-version-row"]'));
      expect(rows.length).toBe(3);
    });

    it('should render no rows when versions array is empty', () => {
      createComponent(makeModel({ versions: [] }));

      const rows = fixture.debugElement.queryAll(By.css('[data-testid="previous-version-row"]'));
      expect(rows.length).toBe(0);
    });

    it('should display correct versionText in each row in received order', () => {
      const model = makeModel({
        versions: [
          {
            connectVersionId: 'cv-3',
            connectFileId: 'cf-3',
            name: 'v3',
            versionNumber: 3,
            versionText: 'v3',
            isModelConverted: true,
            uploadedAt: '2024-03-01',
          },
          {
            connectVersionId: 'cv-2',
            connectFileId: 'cf-2',
            name: 'v2',
            versionNumber: 2,
            versionText: 'v2',
            isModelConverted: true,
            uploadedAt: '2024-02-01',
          },
          {
            connectVersionId: 'cv-1',
            connectFileId: 'cf-1',
            name: 'v1',
            versionNumber: 1,
            versionText: 'v1',
            isModelConverted: true,
            uploadedAt: '2024-01-01',
          },
        ],
      });
      createComponent(model);

      const versionTexts = fixture.debugElement
        .queryAll(By.css('[data-testid="version-text-input"]'))
        .map((el) => el.nativeElement.value);
      expect(versionTexts).toEqual(['v3', 'v2', 'v1']);
    });
  });

  describe('activeLang', () => {
    it('should return the active language from TranslocoService when en-US', () => {
      // Arrange
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.getActiveLang = () => 'en-US';
      createComponent(makeModel());

      // Assert
      expect(component.activeLang).toBe('en-US');
    });

    it('should return the active language from TranslocoService when en-GB', () => {
      // Arrange
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.getActiveLang = () => 'en-GB';
      createComponent(makeModel());

      // Assert
      expect(component.activeLang).toBe('en-GB');
    });
  });

  describe('inline editing — name field', () => {
    it('should show validation error and not call facade when name is empty and Enter is pressed', () => {
      // Arrange
      createComponent(makeModel({ versions: [makeVersion()] }));
      const input: HTMLInputElement = fixture.debugElement.queryAll(By.css('[data-testid="name-input"]'))[0]
        .nativeElement;

      // Act
      input.value = '';
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      fixture.detectChanges();

      // Assert
      expect(fixture.debugElement.query(By.css('[data-testid="name-error"]'))).not.toBeNull();
      expect(modelsFacade.updateModelVersionField).not.toHaveBeenCalled();
    });

    it('should show validation error and not call facade when name is empty and blur fires', () => {
      // Arrange
      createComponent(makeModel({ versions: [makeVersion()] }));
      const input: HTMLInputElement = fixture.debugElement.queryAll(By.css('[data-testid="name-input"]'))[0]
        .nativeElement;

      // Act
      input.value = '';
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('blur', { bubbles: true }));
      fixture.detectChanges();

      // Assert
      expect(fixture.debugElement.query(By.css('[data-testid="name-error"]'))).not.toBeNull();
      expect(modelsFacade.updateModelVersionField).not.toHaveBeenCalled();
    });

    it('should call facade with correct request and show no error when valid name and Enter is pressed', () => {
      // Arrange
      const version = makeVersion({ versionNumber: 2, name: 'Original' });
      createComponent(makeModel({ id: 'model-1', versions: [version] }));
      const input: HTMLInputElement = fixture.debugElement.queryAll(By.css('[data-testid="name-input"]'))[0]
        .nativeElement;

      // Act — focus first so programmatic blur() in the handler fires the blur event in JSDOM
      input.focus();
      input.value = 'New Name';
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      fixture.detectChanges();

      // Assert
      expect(fixture.debugElement.query(By.css('[data-testid="name-error"]'))).toBeNull();
      expect(modelsFacade.updateModelVersionField).toHaveBeenCalledTimes(1);
      expect(modelsFacade.updateModelVersionField).toHaveBeenCalledWith({
        fieldName: 'name',
        updatedValue: 'New Name',
        versionNumber: 2,
        modelId: 'model-1',
      });
    });

    it('should call facade when valid name and blur fires', () => {
      // Arrange
      const version = makeVersion({ versionNumber: 2, name: 'Original' });
      createComponent(makeModel({ id: 'model-1', versions: [version] }));
      const input: HTMLInputElement = fixture.debugElement.queryAll(By.css('[data-testid="name-input"]'))[0]
        .nativeElement;

      // Act
      input.value = 'New Name';
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('blur', { bubbles: true }));
      fixture.detectChanges();

      // Assert
      expect(fixture.debugElement.query(By.css('[data-testid="name-error"]'))).toBeNull();
      expect(modelsFacade.updateModelVersionField).toHaveBeenCalledTimes(1);
    });

    it('should not call facade when valid name is unchanged on blur', () => {
      // Arrange
      const version = makeVersion({ versionNumber: 2, name: 'Original' });
      createComponent(makeModel({ id: 'model-1', versions: [version] }));
      const input: HTMLInputElement = fixture.debugElement.queryAll(By.css('[data-testid="name-input"]'))[0]
        .nativeElement;

      // Act — blur with the same value as the original name
      input.value = 'Original';
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('blur', { bubbles: true }));
      fixture.detectChanges();

      // Assert
      expect(modelsFacade.updateModelVersionField).not.toHaveBeenCalled();
    });

    it('should not call facade and should prevent default when Tab is pressed and name is invalid', () => {
      // Arrange
      createComponent(makeModel({ versions: [makeVersion()] }));
      const input: HTMLInputElement = fixture.debugElement.queryAll(By.css('[data-testid="name-input"]'))[0]
        .nativeElement;
      const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
      const preventDefaultSpy = jest.spyOn(event, 'preventDefault');
      const stopPropagationSpy = jest.spyOn(event, 'stopPropagation');

      // Act
      input.value = '';
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(event);
      fixture.detectChanges();

      // Assert
      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(stopPropagationSpy).toHaveBeenCalled();
      expect(modelsFacade.updateModelVersionField).not.toHaveBeenCalled();
    });
  });

  describe('inline editing — versionText field', () => {
    it('should call facade with versionText when Enter is pressed with changed value', () => {
      // Arrange
      const version = makeVersion({ versionNumber: 2, versionText: 'alpha' });
      createComponent(makeModel({ id: 'model-1', versions: [version] }));
      const input: HTMLInputElement = fixture.debugElement.queryAll(By.css('[data-testid="version-text-input"]'))[0]
        .nativeElement;

      // Act — focus first so programmatic blur() in the handler fires the blur event in JSDOM
      input.focus();
      input.value = 'beta';
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      fixture.detectChanges();

      // Assert
      expect(modelsFacade.updateModelVersionField).toHaveBeenCalledTimes(1);
      expect(modelsFacade.updateModelVersionField).toHaveBeenCalledWith(
        expect.objectContaining({ fieldName: 'versionText', updatedValue: 'beta' })
      );
    });

    it('should not call facade when versionText value is unchanged on blur', () => {
      // Arrange
      const version = makeVersion({ versionNumber: 2, versionText: 'alpha' });
      createComponent(makeModel({ id: 'model-1', versions: [version] }));
      const input: HTMLInputElement = fixture.debugElement.queryAll(By.css('[data-testid="version-text-input"]'))[0]
        .nativeElement;

      // Act — keep same value
      input.value = 'alpha';
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('blur', { bubbles: true }));
      fixture.detectChanges();

      // Assert
      expect(modelsFacade.updateModelVersionField).not.toHaveBeenCalled();
    });

    it('should not call facade when a non-Enter key is pressed on versionText input', () => {
      // Arrange
      const version = makeVersion({ versionNumber: 2, versionText: 'alpha' });
      createComponent(makeModel({ id: 'model-1', versions: [version] }));
      const input: HTMLInputElement = fixture.debugElement.queryAll(By.css('[data-testid="version-text-input"]'))[0]
        .nativeElement;

      // Act
      input.value = 'beta';
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
      fixture.detectChanges();

      // Assert
      expect(modelsFacade.updateModelVersionField).not.toHaveBeenCalled();
    });

    it('should call facade with versionText when value is changed and blur fires', () => {
      // Arrange
      const version = makeVersion({ versionNumber: 2, versionText: 'alpha' });
      createComponent(makeModel({ id: 'model-1', versions: [version] }));
      const input: HTMLInputElement = fixture.debugElement.queryAll(By.css('[data-testid="version-text-input"]'))[0]
        .nativeElement;

      // Act
      input.value = 'beta';
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('blur', { bubbles: true }));
      fixture.detectChanges();

      // Assert
      expect(modelsFacade.updateModelVersionField).toHaveBeenCalledTimes(1);
      expect(modelsFacade.updateModelVersionField).toHaveBeenCalledWith(
        expect.objectContaining({ fieldName: 'versionText', updatedValue: 'beta' })
      );
    });

    it('should call facade when versionText is cleared', () => {
      // Arrange - backend will return v{N} default
      const version = makeVersion({ versionNumber: 2, versionText: 'custom' });
      createComponent(makeModel({ id: 'model-1', versions: [version] }));
      const input: HTMLInputElement = fixture.debugElement.queryAll(By.css('[data-testid="version-text-input"]'))[0]
        .nativeElement;

      // Act
      input.value = '';
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('blur', { bubbles: true }));
      fixture.detectChanges();

      // Assert - dispatches empty string, backend returns 'v2'
      expect(modelsFacade.updateModelVersionField).toHaveBeenCalledTimes(1);
      expect(modelsFacade.updateModelVersionField).toHaveBeenCalledWith({
        modelId: 'model-1',
        versionNumber: 2,
        fieldName: 'versionText',
        updatedValue: '',
      });
    });
  });

  describe('inline editing — focus locking on invalid name', () => {
    it('should attempt to re-focus the input after invalid blur via setTimeout', () => {
      // Arrange
      jest.useFakeTimers();
      createComponent(makeModel({ versions: [makeVersion()] }));
      const input: HTMLInputElement = fixture.debugElement.queryAll(By.css('[data-testid="name-input"]'))[0]
        .nativeElement;
      const focusSpy = jest.spyOn(input, 'focus');

      // Act — blur with empty name triggers setTimeout re-focus
      input.value = '';
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('blur', { bubbles: true }));
      fixture.detectChanges();
      jest.runAllTimers();

      // Assert
      expect(focusSpy).toHaveBeenCalled();
      jest.useRealTimers();
    });
  });
});
