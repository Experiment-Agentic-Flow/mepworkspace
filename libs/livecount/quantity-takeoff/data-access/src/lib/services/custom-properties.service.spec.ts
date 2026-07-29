import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { signal } from '@angular/core';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';
import { PsetServiceClient } from './pset-service.client';
import { CustomPropertiesService } from './custom-properties.service';
import { firstValueFrom } from 'rxjs';

describe('CustomPropertiesService', () => {
  let service: CustomPropertiesService;
  let psetServiceClient: jest.Mocked<PsetServiceClient>;
  let projectsApi: jest.Mocked<ProjectsApi>;
  let estimatesApi: jest.Mocked<EstimatesApi>;

  beforeEach(() => {
    jest.resetAllMocks();

    psetServiceClient = MockService(PsetServiceClient) as jest.Mocked<PsetServiceClient>;
    projectsApi = MockService(ProjectsApi, {
      selectedProject: signal({ id: 'project-123', name: 'Test Project' } as any),
    }) as jest.Mocked<ProjectsApi>;
    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId: signal('estimate-456'),
      selectedEstimate: signal({ name: 'Test Estimate' } as any),
    }) as jest.Mocked<EstimatesApi>;

    TestBed.configureTestingModule({
      providers: [
        CustomPropertiesService,
        { provide: PsetServiceClient, useFactory: () => psetServiceClient },
        { provide: ProjectsApi, useFactory: () => projectsApi },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
      ],
    });

    service = TestBed.inject(CustomPropertiesService);
  });

  describe('loadCustomProperties', () => {
    it('should return empty customProperties and isStorageCreated=false when 404 is returned', (done) => {
      // Arrange
      const notFoundError = { response: { status: 404 } };
      psetServiceClient.getDefinition = jest.fn().mockRejectedValue(notFoundError);

      // Act
      service.loadCustomProperties().subscribe((result) => {
        expect(result.customProperties).toEqual([]);
        expect(result.isStorageCreated).toBe(false);
        done();
      });
    });

    it('should rethrow errors that are not 404', (done) => {
      // Arrange
      const serverError = { response: { status: 500 } };
      psetServiceClient.getDefinition = jest.fn().mockRejectedValue(serverError);

      // Act
      service.loadCustomProperties().subscribe({
        next: () => fail('expected error'),
        error: (err) => {
          expect(err).toEqual(serverError);
          done();
        },
      });
    });

    it('should map response definition to PsetDefinition array', (done) => {
      // Arrange
      const response = {
        data: {
          schema: {
            props: {
              'prop-001': { type: 'number' },
              'prop-002': { type: 'string' },
            },
          },
          i18n: {
            'en-US': {
              props: {
                'prop-001': 'Wall Thickness',
                'prop-002': 'Category',
              },
            },
            ___custom_properties_activated_date____: {
              props: {
                'prop-001': '2024-01-15T10:00:00.000Z',
              },
            },
          },
        },
      };
      psetServiceClient.getDefinition = jest.fn().mockResolvedValue(response);

      // Act
      service.loadCustomProperties().subscribe((result) => {
        expect(result.customProperties).toHaveLength(2);
        const wallThickness = result.customProperties.find((r) => r.id === 'prop-001');
        expect(wallThickness).toMatchObject({
          id: 'prop-001',
          propertyName: 'Wall Thickness',
          pSetName: '',
          propertyType: PropertyType.Count,
          activatedDate: '2024-01-15T10:00:00.000Z',
        });
        const category = result.customProperties.find((r) => r.id === 'prop-002');
        expect(category).toMatchObject({
          id: 'prop-002',
          propertyName: 'Category',
          pSetName: '',
          propertyType: PropertyType.StringValue,
        });
        expect(result.isStorageCreated).toBe(true);
        done();
      });
    });

    it('should return empty customProperties and isStorageCreated=true when schema has no props', (done) => {
      // Arrange
      const response = { data: { schema: {}, i18n: {} } };
      psetServiceClient.getDefinition = jest.fn().mockResolvedValue(response);

      // Act
      service.loadCustomProperties().subscribe((result) => {
        expect(result.customProperties).toEqual([]);
        expect(result.isStorageCreated).toBe(true);
        done();
      });
    });

    it('should use property id as name when no en-US translation exists', (done) => {
      // Arrange
      const response = {
        data: {
          schema: { props: { 'unknown-prop': { type: 'lengthMeasure' } } },
          i18n: {},
        },
      };
      psetServiceClient.getDefinition = jest.fn().mockResolvedValue(response);

      // Act
      service.loadCustomProperties().subscribe((result) => {
        expect(result.customProperties[0].propertyName).toBe('unknown-prop');
        expect(result.customProperties[0].propertyType).toBe(PropertyType.LengthMeasure);
        done();
      });
    });

    it('should map schema types correctly to PropertyType', (done) => {
      // Arrange
      const response = {
        data: {
          schema: {
            props: {
              a: { type: 'areaMeasure' },
              b: { type: 'volumeMeasure' },
              c: { type: 'unknown' },
            },
          },
          i18n: {},
        },
      };
      psetServiceClient.getDefinition = jest.fn().mockResolvedValue(response);

      // Act
      service.loadCustomProperties().subscribe((result) => {
        expect(result.customProperties.find((r) => r.id === 'a')?.propertyType).toBe(PropertyType.AreaMeasure);
        expect(result.customProperties.find((r) => r.id === 'b')?.propertyType).toBe(PropertyType.VolumeMeasure);
        expect(result.customProperties.find((r) => r.id === 'c')?.propertyType).toBe(PropertyType.StringValue);
        done();
      });
    });

    it('should build the correct libId and defId from project and estimate', () => {
      // Arrange
      psetServiceClient.getDefinition = jest.fn().mockResolvedValue({ data: { schema: {}, i18n: {} } });

      // Act
      service.loadCustomProperties().subscribe();

      // Assert
      expect(psetServiceClient.getDefinition).toHaveBeenCalledWith('lib:project-123', 'def:estimate-456');
    });
  });

  describe('saveCustomProperties', () => {
    const customProperties: PsetDefinition[] = [
      {
        id: 'cp-001',
        propertyName: 'Wall Thickness',
        pSetName: '',
        propertyType: PropertyType.Count,
        activatedDate: '2024-01-15T10:00:00.000Z' as any,
      },
      { id: 'cp-002', propertyName: 'Category', pSetName: '', propertyType: PropertyType.StringValue },
    ];

    describe('when storage is already created (isStorageCreated=true)', () => {
      it('should call updateDefinition with correct args and return custom properties', (done) => {
        // Arrange
        psetServiceClient.updateDefinition = jest.fn().mockResolvedValue(undefined);

        // Act
        service.saveCustomProperties(customProperties, true).subscribe((result) => {
          expect(result).toEqual(customProperties);
          expect(psetServiceClient.updateDefinition).toHaveBeenCalledWith(
            'lib:project-123',
            'def:estimate-456',
            expect.objectContaining({
              schema: expect.objectContaining({ props: expect.any(Object) }),
              i18n: expect.objectContaining({ 'en-US': expect.any(Object) }),
            })
          );
          done();
        });
      });

      it('should include correct schema props in updateDefinition payload', (done) => {
        // Arrange
        psetServiceClient.updateDefinition = jest.fn().mockResolvedValue(undefined);

        // Act
        service.saveCustomProperties(customProperties, true).subscribe(() => {
          const [, , payload] = (psetServiceClient.updateDefinition as jest.Mock).mock.calls[0];
          expect(payload.schema.props['cp-001']).toEqual({ type: 'number' });
          expect(payload.schema.props['cp-002']).toEqual({ type: 'string' });
          done();
        });
      });

      it('should include en-US translations in updateDefinition payload', (done) => {
        // Arrange
        psetServiceClient.updateDefinition = jest.fn().mockResolvedValue(undefined);

        // Act
        service.saveCustomProperties(customProperties, true).subscribe(() => {
          const [, , payload] = (psetServiceClient.updateDefinition as jest.Mock).mock.calls[0];
          expect(payload.i18n['en-US'].props['cp-001']).toBe('Wall Thickness');
          expect(payload.i18n['en-US'].props['cp-002']).toBe('Category');
          done();
        });
      });

      it('should include activated dates in updateDefinition payload', (done) => {
        // Arrange
        psetServiceClient.updateDefinition = jest.fn().mockResolvedValue(undefined);

        // Act
        service.saveCustomProperties(customProperties, true).subscribe(() => {
          const [, , payload] = (psetServiceClient.updateDefinition as jest.Mock).mock.calls[0];
          expect(payload.i18n['___custom_properties_activated_date____'].props['cp-001']).toBe(
            '2024-01-15T10:00:00.000Z'
          );
          done();
        });
      });

      it('should propagate errors from updateDefinition', (done) => {
        // Arrange
        const error = new Error('Update failed');
        psetServiceClient.updateDefinition = jest.fn().mockRejectedValue(error);

        // Act
        service.saveCustomProperties(customProperties, true).subscribe({
          next: () => fail('expected error'),
          error: (err) => {
            expect(err).toEqual(error);
            done();
          },
        });
      });
    });

    describe('when storage is not yet created (isStorageCreated=false)', () => {
      it('should call createLibrary then createDefinition and return custom properties', (done) => {
        // Arrange
        psetServiceClient.createLibrary = jest.fn().mockResolvedValue(undefined);
        psetServiceClient.createDefinition = jest.fn().mockResolvedValue(undefined);

        // Act
        service.saveCustomProperties(customProperties, false).subscribe((result) => {
          expect(result).toEqual(customProperties);
          expect(psetServiceClient.createLibrary).toHaveBeenCalledTimes(1);
          expect(psetServiceClient.createDefinition).toHaveBeenCalledTimes(1);
          done();
        });
      });

      it('should create library with correct id and project policy', (done) => {
        // Arrange
        psetServiceClient.createLibrary = jest.fn().mockResolvedValue(undefined);
        psetServiceClient.createDefinition = jest.fn().mockResolvedValue(undefined);

        // Act
        service.saveCustomProperties(customProperties, false).subscribe(() => {
          const [libraryPayload] = (psetServiceClient.createLibrary as jest.Mock).mock.calls[0];
          expect(libraryPayload.id).toBe('lib:project-123');
          expect(libraryPayload.name).toBe('Test Project Custom Properties Library');
          done();
        });
      });

      it('should create definition with correct id and schema', (done) => {
        // Arrange
        psetServiceClient.createLibrary = jest.fn().mockResolvedValue(undefined);
        psetServiceClient.createDefinition = jest.fn().mockResolvedValue(undefined);

        // Act
        service.saveCustomProperties(customProperties, false).subscribe(() => {
          const [libId, definitionPayload] = (psetServiceClient.createDefinition as jest.Mock).mock.calls[0];
          expect(libId).toBe('lib:project-123');
          expect(definitionPayload.id).toBe('def:estimate-456');
          expect(definitionPayload.name).toBe('Test Estimate Custom Properties');
          done();
        });
      });

      it('should proceed to createDefinition even if createLibrary returns 409', (done) => {
        // Arrange
        const conflictError = { response: { status: 409 } };
        psetServiceClient.createLibrary = jest.fn().mockRejectedValue(conflictError);
        psetServiceClient.createDefinition = jest.fn().mockResolvedValue(undefined);

        // Act
        service.saveCustomProperties(customProperties, false).subscribe((result) => {
          expect(result).toEqual(customProperties);
          expect(psetServiceClient.createDefinition).toHaveBeenCalledTimes(1);
          done();
        });
      });

      it('should propagate non-409 errors from createLibrary', (done) => {
        // Arrange
        const serverError = { response: { status: 500 } };
        psetServiceClient.createLibrary = jest.fn().mockRejectedValue(serverError);

        // Act
        service.saveCustomProperties(customProperties, false).subscribe({
          next: () => fail('expected error'),
          error: (err) => {
            expect(err).toEqual(serverError);
            done();
          },
        });
      });
    });

    describe('mapPropertyTypeToSchemaType (via saveCustomProperties)', () => {
      it.each([
        [PropertyType.LengthMeasure, 'lengthMeasure'],
        [PropertyType.AreaMeasure, 'areaMeasure'],
        [PropertyType.VolumeMeasure, 'volumeMeasure'],
        [PropertyType.StringValue, 'string'],
      ])('should map PropertyType %i to schema type %s', (propertyType, expectedSchemaType, done: any) => {
        // Arrange
        const props: PsetDefinition[] = [{ id: 'p', propertyName: 'P', pSetName: '', propertyType }];
        psetServiceClient.updateDefinition = jest.fn().mockResolvedValue(undefined);

        // Act
        service.saveCustomProperties(props, true).subscribe(() => {
          const [, , payload] = (psetServiceClient.updateDefinition as jest.Mock).mock.calls[0];
          expect(payload.schema.props['p']).toEqual({ type: expectedSchemaType });
          done();
        });
      });
    });
  });

  describe('getAllCustomPropertyValuesByEstimate', () => {
    it('should return empty array when 404 is returned', (done) => {
      // Arrange
      const notFoundError = { response: { status: 404 } };
      psetServiceClient.listPSetsByDefinition = jest.fn().mockRejectedValue(notFoundError);

      // Act
      service.getAllCustomPropertyValuesByEstimate().subscribe((result) => {
        expect(result).toEqual([]);
        done();
      });
    });

    it('should map PSetResponse items to ElementCustomPropertyValues', (done) => {
      // Arrange
      const response = {
        data: {
          items: [
            { link: 'frn:object:elem-001', props: { 'cp-001': 42, 'cp-002': 'Steel' } },
            { link: 'frn:object:elem-002', props: { 'cp-001': 15 } },
          ],
        },
        hasNextPage: () => false,
      };
      psetServiceClient.listPSetsByDefinition = jest.fn().mockResolvedValue(response);

      // Act
      service.getAllCustomPropertyValuesByEstimate().subscribe((result) => {
        expect(result).toHaveLength(2);
        expect(result[0]).toEqual({ elementId: 'elem-001', propertyValues: { 'cp-001': 42, 'cp-002': 'Steel' } });
        expect(result[1]).toEqual({ elementId: 'elem-002', propertyValues: { 'cp-001': 15 } });
        done();
      });
    });

    it('should handle pagination and accumulate all items', (done) => {
      // Arrange
      const page2Response = {
        data: { items: [{ link: 'frn:object:elem-003', props: { 'cp-001': 99 } }] },
        hasNextPage: () => false,
      };
      const page1Response = {
        data: { items: [{ link: 'frn:object:elem-001', props: { 'cp-001': 10 } }] },
        hasNextPage: () => true,
        nextPage: jest.fn().mockResolvedValue(page2Response),
      };
      psetServiceClient.listPSetsByDefinition = jest.fn().mockResolvedValue(page1Response);

      // Act
      service.getAllCustomPropertyValuesByEstimate().subscribe((result) => {
        expect(result).toHaveLength(2);
        expect(result[0].elementId).toBe('elem-001');
        expect(result[1].elementId).toBe('elem-003');
        expect(page1Response.nextPage).toHaveBeenCalledTimes(1);
        done();
      });
    });

    it('should extract element ID correctly from frn:object: prefix', (done) => {
      // Arrange
      const response = {
        data: { items: [{ link: 'frn:object:my-element-id', props: {} }] },
        hasNextPage: () => false,
      };
      psetServiceClient.listPSetsByDefinition = jest.fn().mockResolvedValue(response);

      // Act
      service.getAllCustomPropertyValuesByEstimate().subscribe((result) => {
        expect(result[0].elementId).toBe('my-element-id');
        done();
      });
    });

    it('should call listPSetsByDefinition with correct libId and defId', () => {
      // Arrange
      const response = { data: { items: [] }, hasNextPage: () => false };
      psetServiceClient.listPSetsByDefinition = jest.fn().mockResolvedValue(response);

      // Act
      service.getAllCustomPropertyValuesByEstimate().subscribe();

      // Assert
      expect(psetServiceClient.listPSetsByDefinition).toHaveBeenCalledWith('lib:project-123', 'def:estimate-456');
    });

    it('should rethrow non-404 errors from listPSetsByDefinition', (done) => {
      // Arrange
      const serverError = { response: { status: 500 } };
      psetServiceClient.listPSetsByDefinition = jest.fn().mockRejectedValue(serverError);

      // Act
      service.getAllCustomPropertyValuesByEstimate().subscribe({
        next: () => fail('expected error'),
        error: (err) => {
          // Assert - error is rethrown
          expect(err).toEqual(serverError);
          done();
        },
      });
    });

    it('should handle null items in first page response', (done) => {
      // Arrange
      const response = {
        data: { items: null },
        hasNextPage: () => false,
      };
      psetServiceClient.listPSetsByDefinition = jest.fn().mockResolvedValue(response);

      // Act
      service.getAllCustomPropertyValuesByEstimate().subscribe((result) => {
        expect(result).toEqual([]);
        done();
      });
    });

    it('should handle null items in subsequent pages during pagination', (done) => {
      // Arrange
      const page2Response = {
        data: { items: null },
        hasNextPage: () => false,
      };
      const page1Response = {
        data: { items: [{ link: 'frn:object:elem-001', props: { 'cp-001': 10 } }] },
        hasNextPage: () => true,
        nextPage: jest.fn().mockResolvedValue(page2Response),
      };
      psetServiceClient.listPSetsByDefinition = jest.fn().mockResolvedValue(page1Response);

      // Act
      service.getAllCustomPropertyValuesByEstimate().subscribe((result) => {
        expect(result).toHaveLength(1);
        expect(result[0].elementId).toBe('elem-001');
        done();
      });
    });
  });

  describe('extractElementIdFromLink', () => {
    it('should extract element ID when link starts with frn:object: prefix', () => {
      // Act
      const result = (service as any).extractElementIdFromLink('frn:object:elem-12345');

      // Assert
      expect(result).toBe('elem-12345');
    });

    it('should return link unchanged when prefix not found', () => {
      // Arrange
      const link = 'some-other-link-format';

      // Act
      const result = (service as any).extractElementIdFromLink(link);

      // Assert
      expect(result).toBe('some-other-link-format');
    });
  });

  describe('patchCustomPropertyData', () => {
    it('should get existing PSet and update with new property value', async () => {
      // Arrange
      const getPSetResponse = {
        data: { v: 3, schemaV: 1, props: { 'cp-001': 'old-value' } },
      };
      const updatePSetResponse = { data: {} };
      psetServiceClient.getPSet = jest.fn().mockResolvedValue(getPSetResponse);
      psetServiceClient.updatePSet = jest.fn().mockResolvedValue(updatePSetResponse);

      // Act
      const result = await firstValueFrom(service.patchCustomPropertyData('elem-001', 'cp-001', 'new-value'));

      // Assert
      expect(result).toBe(true);
      expect(psetServiceClient.getPSet).toHaveBeenCalledWith(
        'frn:object:elem-001',
        'lib:project-123',
        'def:estimate-456'
      );
      expect(psetServiceClient.updatePSet).toHaveBeenCalledWith(
        'frn:object:elem-001',
        'lib:project-123',
        'def:estimate-456',
        { v: 3, props: { 'cp-001': 'new-value' } }
      );
    });

    it('should preserve existing properties when updating a single property', (done) => {
      // Arrange
      const getPSetResponse = {
        data: { v: 2, schemaV: 1, props: { 'cp-001': 10, 'cp-002': 'Steel' } },
      };
      psetServiceClient.getPSet = jest.fn().mockResolvedValue(getPSetResponse);
      psetServiceClient.updatePSet = jest.fn().mockResolvedValue({ data: {} });

      // Act
      service.patchCustomPropertyData('elem-001', 'cp-001', 42).subscribe(() => {
        const [, , , request] = (psetServiceClient.updatePSet as jest.Mock).mock.calls[0];
        expect(request.props).toEqual({ 'cp-001': 42, 'cp-002': 'Steel' });
        done();
      });
    });

    it('should create PSet with updatePSet when getPSet returns 404', (done) => {
      // Arrange
      const notFoundError = { response: { status: 404 } };
      psetServiceClient.getPSet = jest.fn().mockRejectedValue(notFoundError);
      psetServiceClient.updatePSet = jest.fn().mockResolvedValue({ data: {} });

      // Act
      service.patchCustomPropertyData('elem-001', 'cp-001', 'value').subscribe((result) => {
        expect(result).toBe(true);
        expect(psetServiceClient.updatePSet).toHaveBeenCalledWith(
          'frn:object:elem-001',
          'lib:project-123',
          'def:estimate-456',
          { props: { 'cp-001': 'value' } }
        );
        done();
      });
    });

    it('should propagate non-404 errors from getPSet', (done) => {
      // Arrange
      const serverError = { response: { status: 500 } };
      psetServiceClient.getPSet = jest.fn().mockRejectedValue(serverError);

      // Act
      service.patchCustomPropertyData('elem-001', 'cp-001', 'value').subscribe({
        next: () => fail('expected error'),
        error: (err) => {
          expect(err).toEqual(serverError);
          done();
        },
      });
    });

    it('should remove the property (not persist null) when propertyValue is null and the PSet exists', (done) => {
      // Arrange
      const getPSetResponse = {
        data: { v: 5, schemaV: 1, props: { 'cp-001': 'old-value', 'cp-002': 'Steel' } },
      };
      psetServiceClient.getPSet = jest.fn().mockResolvedValue(getPSetResponse);
      psetServiceClient.updatePSet = jest.fn().mockResolvedValue({ data: {} });

      // Act
      service.patchCustomPropertyData('elem-001', 'cp-001', null).subscribe((result) => {
        expect(result).toBe(true);
        expect(psetServiceClient.updatePSet).toHaveBeenCalledWith(
          'frn:object:elem-001',
          'lib:project-123',
          'def:estimate-456',
          { v: 5, props: { 'cp-002': 'Steel' } }
        );
        done();
      });
    });

    it('should skip creating a PSet when propertyValue is null and getPSet returns 404 (nothing to remove)', (done) => {
      // Arrange
      const notFoundError = { response: { status: 404 } };
      psetServiceClient.getPSet = jest.fn().mockRejectedValue(notFoundError);
      psetServiceClient.updatePSet = jest.fn();

      // Act
      service.patchCustomPropertyData('elem-001', 'cp-001', null).subscribe((result) => {
        expect(result).toBe(true);
        expect(psetServiceClient.updatePSet).not.toHaveBeenCalled();
        done();
      });
    });
  });
});
