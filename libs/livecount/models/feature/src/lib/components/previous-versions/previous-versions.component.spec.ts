import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComponentRef, provideZoneChangeDetection } from '@angular/core';
import { PreviousVersionsComponent } from './previous-versions.component';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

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

describe('PreviousVersionsComponent', () => {
  let fixture: ComponentFixture<PreviousVersionsComponent>;
  let component: PreviousVersionsComponent;
  let componentRef: ComponentRef<PreviousVersionsComponent>;

  function createComponent(model: Model3D) {
    fixture = TestBed.createComponent(PreviousVersionsComponent);
    componentRef = fixture.componentRef;
    component = fixture.componentInstance;
    componentRef.setInput('model', model);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        PreviousVersionsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [provideZoneChangeDetection()],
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
          { connectVersionId: 'cv-1', connectFileId: 'cf-1', name: 'v1', versionNumber: 1, isModelConverted: true, uploadedAt: '2024-01-01' },
        ],
      });
      createComponent(model);

      const versions = component.previousVersions();
      expect(versions[0].modelId).toEqual('model-1');
      expect(versions[0].estimateId).toEqual('estimate-1');
    });

    it('should sort versions in descending order by versionNumber', () => {
      const model = makeModel({
        versions: [
          { connectVersionId: 'cv-1', connectFileId: 'cf-1', name: 'v1', versionNumber: 1, isModelConverted: true, uploadedAt: '2024-01-01' },
          { connectVersionId: 'cv-3', connectFileId: 'cf-3', name: 'v3', versionNumber: 3, isModelConverted: true, uploadedAt: '2024-03-01' },
          { connectVersionId: 'cv-2', connectFileId: 'cf-2', name: 'v2', versionNumber: 2, isModelConverted: true, uploadedAt: '2024-02-01' },
        ],
      });
      createComponent(model);

      const versionNumbers = component.previousVersions().map((v) => v.versionNumber);
      expect(versionNumbers).toEqual([3, 2, 1]);
    });

    it('should preserve all version fields alongside the mapped modelId and estimateId', () => {
      const version = { connectVersionId: 'cv-1', connectFileId: 'cf-1', name: 'My Model', versionNumber: 2, isModelConverted: false, uploadedAt: '2024-06-01' };
      createComponent(makeModel({ versions: [version] }));

      const result = component.previousVersions()[0];
      expect(result.name).toEqual('My Model');
      expect(result.versionNumber).toEqual(2);
      expect(result.uploadedAt).toEqual('2024-06-01');
      expect(result.isModelConverted).toEqual(false);
    });
  });

  describe('formatUploadedDate', () => {
    const testDate = new Date(2026, 0, 15); // 15 Jan 2026

    it('should format date as MM/DD/YYYY when active lang is en-US', () => {
      // Arrange
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.getActiveLang = () => 'en-US';
      createComponent(makeModel());

      // Act
      const result = component.formatUploadedDate(testDate);

      // Assert
      expect(result).toBe('01/15/2026');
    });

    it('should format date as DD/MM/YYYY when active lang is en-GB', () => {
      // Arrange
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.getActiveLang = () => 'en-GB';
      createComponent(makeModel());

      // Act
      const result = component.formatUploadedDate(testDate);

      // Assert
      expect(result).toBe('15/01/2026');
    });

    it('should produce different formats for en-US and en-GB', () => {
      // Arrange
      const translocoService = TestBed.inject(TranslocoService);
      const date = new Date(2026, 0, 15);

      translocoService.getActiveLang = () => 'en-US';
      createComponent(makeModel());
      const usResult = component.formatUploadedDate(date);

      translocoService.getActiveLang = () => 'en-GB';
      createComponent(makeModel());
      const gbResult = component.formatUploadedDate(date);

      // Assert
      expect(usResult).not.toBe(gbResult);
    });
  });
});