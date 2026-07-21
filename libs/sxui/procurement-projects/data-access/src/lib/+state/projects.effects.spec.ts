import { HttpErrorResponse, HttpEventType, HttpResponse } from '@angular/common/http';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ProfilesService, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of, ReplaySubject, throwError, TimeoutError } from 'rxjs';
import { BomService } from '../services/bom.service';
import { DistributorIntegrationService } from '../services/distributor-integration.service';
import * as SxuiProjectsActions from './projects.actions';
import { SxuiProjectsEffects } from './projects.effects';
import { SxuiProjectsFacade } from './projects.facade';
import {
  AddNewBomModel,
  BomLineInterface,
  BomLineResponse,
  BomMetaData,
  BomModel,
  CrossReference,
  ErpProjectResponse,
  JobContentsSource,
  OrderLineModel,
  Pricing,
  Product,
  Supplier,
  UpdateBomLineRequest,
  UploadBomFileResponse,
  WorkBreakDown,
  Paginated,
  BatchResponse,
  BatchDeleteRequest,
  RefreshItemPricesRequest,
  RefreshItemPriceView,
  RefreshItemResponse,
} from '@hcworkspace/sxui/procurement-projects/model';
import { ContractorIntegrationService } from '../services/contractor-integration.service';
import { JobContentsConfig } from '../config/job-contents.config';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import {
  ContentProcurementSignalrReceiverService,
  ProcurementProjectsService,
} from '@hcworkspace/sxui/procurement-projects/data-access';
import { ContentPricingManagerService } from '../services/content-pricing-manager-service';

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: SxuiProjectsEffects;

  const mockMetaDataResonse = {
    applicationName: '',
    userId: '',
    sourceId: '',
    customerId: '',
    fileName: '',
    batchStatus: '',
    uploadedUtc: '',
    contentType: '',
  } as BomMetaData;

  const mockUploadResponse = {
    metadata: mockMetaDataResonse,
    fileUrn: '',
    sharedUploadUrl: '',
    metadataHeaderKey: '',
  } as UploadBomFileResponse;

  const hubConnectionBuilderStub = <HubConnectionBuilder>{
    build: () => <HubConnection>{},
    withUrl: (url: string) => <HubConnectionBuilder>{},
    configureLogging: (logLevel: LogLevel) => <HubConnectionBuilder>{},
  };
  let mockBom1, mockBom2: BomModel;
  let mockBomLine: BomLineResponse;
  let mockErpProjectsResponse: Paginated<ErpProjectResponse>;
  let mockBomLines: Paginated<BomLineResponse>;
  let mockBoms: Paginated<BomModel>;
  let mockBomLinesBatch: BatchResponse<BomLineResponse>;

  beforeEach(() => {
    mockBom1 = {
      id: '1',
      name: 'test BOM',
      description: 'Description of the test BOM',
      applicationName: 'MEP',
      createDate: new Date(),
      createdBy: 'John',
      lastUpdatedDate: new Date(),
      projectId: 'id',
    } as BomModel;

    mockBom2 = {
      id: '2',
      name: 'BOM 1234',
      description: 'wonderful serenity',
      applicationName: 'MEP',
      createDate: new Date(),
      createdBy: 'Caroline',
      lastUpdatedDate: new Date(),
      projectId: 'id',
    } as BomModel;

    mockBomLine = {
      id: 'id',
      catalog: 'catalog-1',
      bomId: 'bomId',
      lastUpdatedDate: new Date(),
      orderLines: [
        {
          id: 'orderLine-id',
          isDeleted: false,
          orderId: 'order-id',
          quantity: 1,
        } as OrderLineModel,
      ] as OrderLineModel[],
      pricing: {
        uomQuantity: 1,
        sourcePrice: 10,
        supplierPrice: 1000,
        unitPrice: 1000,
      } as Pricing,
      product: {
        description: 'description',
        manufacturerName: 'manufacturer-name',
        type: 'type',
        size: 'size',
      } as Product,
      quantity: 20,
      references: [
        {
          source: 'source',
          identifier: 'identifier',
        } as CrossReference,
      ] as CrossReference[],
      supplier: {
        id: 'supplier-id',
        name: 'supplier-name',
        accountNumber: 'account-number',
      } as Supplier,
      workBreakdown: {
        phase: 'phase',
        costCode: 'costCode',
      } as WorkBreakDown,
    } as BomLineResponse;

    mockBomLines = {
      itemCount: 2,
      items: [mockBomLine] as BomLineResponse[],
      pageNumber: 1,
      pageSize: 1,
      totalItems: 1,
      totalPages: 1,
    } as Paginated<BomLineResponse>;

    mockBomLinesBatch = {
      requestCount: 1,
      missingCount: 0,
      itemCount: 1,
      items: [
        {
          identifier: mockBomLine.id,
          item: mockBomLine,
        },
      ],
    } as BatchResponse<BomLineResponse>;

    mockBoms = {
      itemCount: 2,
      items: [mockBom1, mockBom2] as BomModel[],
      pageNumber: 1,
      pageSize: 1,
      totalItems: 2,
      totalPages: 1,
    } as Paginated<BomModel>;

    mockErpProjectsResponse = {
      itemCount: 2,
      items: [
        {
          id: 'erpProjectId-1',
          name: 'erpProjectName-1',
          erpJobCode: 'erpProjectCode-1',
        },
        {
          id: 'erpProjectId-2',
          name: 'erpProjectName-2',
          erpJobCode: 'erpProjectCode-2',
        },
      ] as ErpProjectResponse[],
      pageNumber: 1,
      pageSize: 2,
      totalItems: 2,
      totalPages: 1,
    } as Paginated<ErpProjectResponse>;

    const translocoServiceStub: TranslocoService = {
      translate: () => {},
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    } as any;
    const sxuiProjectsFacadeStub = {
      connectLicenseId$: of('LIC_123456'),
    } as any;
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SxuiProjectsEffects,
        { provide: ProjectsService, useFactory: () => MockService(ProjectsService) },
        { provide: ProcurementProjectsService, useFactory: () => MockService(ProcurementProjectsService) },
        { provide: ProfilesService, useFactory: () => MockService(ProfilesService) },
        { provide: BomService, useFactory: () => MockService(BomService) },
        { provide: JobContentsConfig, useValue: {} },
        { provide: DistributorIntegrationService, useFactory: () => MockService(DistributorIntegrationService) },
        { provide: ContractorIntegrationService, useFactory: () => MockService(ContractorIntegrationService) },
        {
          provide: ContentProcurementSignalrReceiverService,
          useFactory: () => MockService(ContentProcurementSignalrReceiverService),
        },
        { provide: ContentPricingManagerService, useFactory: () => MockService(ContentPricingManagerService) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: SxuiProjectsFacade, useFactory: () => sxuiProjectsFacadeStub },
        {
          provide: HubConnectionBuilder,
          useFactory: () => hubConnectionBuilderStub,
        },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SxuiProjectsEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(SxuiProjectsEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadBoms', () => {
    it('should fetch all BOMs and dispatch loadProjectsSuccess', () => {
      const service = TestBed.inject(BomService);

      service.getBoms = jasmine.createSpy('getBomList').and.returnValue(of(mockBoms));
      let result;
      effects.loadBoms$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadBoms({ projectId: 'id', pageNumber: 1, pageSize: 1 }));

      expect(service.getBoms).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.loadBomsSuccess({ boms: mockBoms }));
    });

    it('should dispatch loadBomsFailure action when error is thrown from getBomList() on the service ', () => {
      const service = TestBed.inject(BomService);
      service.getBoms = jasmine.createSpy('getBomList').and.returnValue(throwError('error'));
      spyOn<any>(console, 'error');
      let result;
      effects.loadBoms$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadBoms({ projectId: '', pageNumber: 1, pageSize: 1 }));

      expect(service.getBoms).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.loadBomsFailure({ errorMessage: 'error' }));
    });
  });

  describe('loadErpRegistrations', () => {
    it('should return 200(OK) response and dispatch loadErpRegistrationsSuccess action', () => {
      const service = TestBed.inject(DistributorIntegrationService);
      const response = {
        status: 200,
        statusText: 'OK',
        ok: true,
        type: HttpEventType.Response,
      };

      service.getErpRegistrations = jasmine.createSpy('getErpRegistrations').and.returnValue(of(response));
      let result;
      effects.loadErpRegistrations$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadErpRegistrations('distributorId', 'queryType'));

      expect(service.getErpRegistrations).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.loadErpRegistrationsSuccess());
    });

    it('should return 204(NoContent) response and dispatch loadErpRegistrationsFailure action', () => {
      const service = TestBed.inject(DistributorIntegrationService);
      const response = {
        status: 204,
        statusText: 'NoContent',
        ok: false,
        type: HttpEventType.Response,
      };

      service.getErpRegistrations = jasmine.createSpy('getErpRegistrations').and.returnValue(of(response));
      let result;
      effects.loadErpRegistrations$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadErpRegistrations('distributorId', 'queryType'));

      expect(service.getErpRegistrations).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        SxuiProjectsActions.loadErpRegistrationsFailure({ errorMessage: 'No ErpRegistrations were found' })
      );
    });

    it('should dispatch loadErpRegistrationsFailure action when error is thrown from getErpRegistrations() on the service', () => {
      const errorMessage = 'No ErpRegistrations were found';
      const service = TestBed.inject(DistributorIntegrationService);
      service.getErpRegistrations = jasmine.createSpy('getErpRegistrations').and.returnValue(throwError(errorMessage));
      spyOn<any>(console, 'error');

      let result;
      effects.loadErpRegistrations$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadErpRegistrations('distributorId', 'queryType'));

      expect(service.getErpRegistrations).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.loadErpRegistrationsFailure({ errorMessage: errorMessage }));
    });
  });

  describe('loadBom', () => {
    it('should GET BOM and dispatch loadBomSuccess action', () => {
      const service = TestBed.inject(BomService);

      const expectedResult = mockBom1;
      service.getBom = jasmine.createSpy('getBom').and.returnValue(of(mockBom1));
      let result;
      effects.loadBom$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadBom({ bomId: '1' }));

      expect(service.getBom).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.loadBomSuccess({ bom: expectedResult }));
    });

    it('should dispatch loadBomFailure action when error is thrown from getBom on the service ', () => {
      const service = TestBed.inject(BomService);
      service.getBom = jasmine.createSpy('getBom').and.returnValue(throwError('error'));
      spyOn<any>(console, 'error');
      let result;
      effects.loadBom$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadBom({ bomId: '1' }));

      expect(service.getBom).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.loadBomFailure({ errorMessage: 'error' }));
    });
  });

  describe('loadErpProjects', () => {
    it('should GET erpProjects and dispatch loadErpProjectsSuccess action', () => {
      const service = TestBed.inject(ContractorIntegrationService);

      const expectedResult = mockErpProjectsResponse;
      service.getErpProjects = jasmine.createSpy('getErpProjects').and.returnValue(of(mockErpProjectsResponse));

      let result;
      effects.loadErpProjects$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadErpProjects({ pageNumber: 1, pageSize: 2 }));

      expect(service.getErpProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.loadErpProjectsSuccess({ erpProjects: expectedResult }));
    });

    it('should dispatch loadErpProjectsFailure action when error is thrown from getErpProjects on the service ', () => {
      const service = TestBed.inject(ContractorIntegrationService);
      service.getErpProjects = jasmine.createSpy('getErpProjects').and.returnValue(throwError('error'));
      spyOn<any>(console, 'error');

      let result;
      effects.loadErpProjects$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadErpProjects({ pageNumber: 1, pageSize: 2 }));

      expect(service.getErpProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.loadErpProjectsFailure({ errorMessage: 'error' }));
    });
  });

  describe('Create Bom Definition', () => {
    it('should set cost code in metadata when present in request', () => {
      const bomService = TestBed.inject(BomService);
      const signalRService = TestBed.inject(ContentProcurementSignalrReceiverService);
      mockMetaDataResonse.costCode = 'Cost Code';

      bomService.getBomFileUploadUri = jasmine.createSpy('getBomFileUploadUri').and.returnValue(of(mockUploadResponse));
      signalRService.createBomRequest = new BehaviorSubject<string>('');
      signalRService.createBomRequest.next = jasmine.createSpy('next');
      signalRService.signalRConnected$ = of(true);
      bomService.createBomDefinition = jasmine
        .createSpy('createBomDefinition')
        .and.returnValue(of('bc6cb418-236c-44b8-aef1-4da4826e42d3'));
      bomService.uploadBomFile = jasmine.createSpy('uploadBomFile').and.returnValue(of({}));

      let result;
      effects.createBomDefinition$.subscribe((action) => (result = action));

      actions$.next(
        SxuiProjectsActions.createBomDefinition(
          {
            createdByName: '',
            sourceId: '',
            applicationName: '',
            projectId: '',
            description: '',
            name: '',
            costCode: 'Cost Code',
          },
          new File([], ''),
          JobContentsSource.Estimation
        )
      );

      const mockMetadata = { ...mockUploadResponse.metadata, costCode: 'Cost Code' };

      expect(bomService.uploadBomFile).toHaveBeenCalledWith('', mockMetadata, new File([], ''));
    });

    it('should GET the file upload url, POST the bom definition, and PATCH the file upload', () => {
      const bomService = TestBed.inject(BomService);
      const signalRService = TestBed.inject(ContentProcurementSignalrReceiverService);

      bomService.getBomFileUploadUri = jasmine.createSpy('getBomFileUploadUri').and.returnValue(of(mockUploadResponse));
      signalRService.createBomRequest = new BehaviorSubject<string>('');
      signalRService.createBomRequest.next = jasmine.createSpy('next');
      signalRService.signalRConnected$ = of(true);
      bomService.createBomDefinition = jasmine
        .createSpy('createBomDefinition')
        .and.returnValue(of('bc6cb418-236c-44b8-aef1-4da4826e42d3'));
      bomService.uploadBomFile = jasmine.createSpy('uploadBomFile').and.returnValue(of({}));

      let result;
      effects.createBomDefinition$.subscribe((action) => (result = action));

      actions$.next(
        SxuiProjectsActions.createBomDefinition(
          {
            createdByName: '',
            sourceId: '',
            applicationName: '',
            projectId: '',
            description: '',
            name: '',
            costCode: '',
          },
          new File([], ''),
          JobContentsSource.Estimation
        )
      );

      expect(bomService.getBomFileUploadUri).toHaveBeenCalledTimes(1);
      expect(bomService.createBomDefinition).toHaveBeenCalledTimes(1);
      expect(bomService.uploadBomFile).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        SxuiProjectsActions.createBomDefinitionSuccess({ bomDefinitionId: 'bc6cb418-236c-44b8-aef1-4da4826e42d3' })
      );
    });

    it('should fail on the uploadBomFile operation', () => {
      const bomService = TestBed.inject(BomService);
      const signalRService = TestBed.inject(ContentProcurementSignalrReceiverService);

      const httpErrorResponse = new HttpErrorResponse({
        error: 'Simulated error',
        status: 500,
        statusText: 'Internal Server Error',
      });

      bomService.getBomFileUploadUri = jasmine.createSpy('getBomFileUploadUri').and.returnValue(of(mockUploadResponse));
      signalRService.createBomRequest = new BehaviorSubject<string>('');
      signalRService.createBomRequest.next = jasmine.createSpy('next');
      signalRService.signalRConnected$ = of(true);
      bomService.createBomDefinition = jasmine
        .createSpy('createBomDefinition')
        .and.returnValue(of('bc6cb418-236c-44b8-aef1-4da4826e42d3'));
      bomService.uploadBomFile = jasmine.createSpy('uploadBomFile').and.returnValue(throwError(httpErrorResponse));

      let result;
      effects.createBomDefinition$.subscribe((action) => (result = action));

      actions$.next(
        SxuiProjectsActions.createBomDefinition(
          {
            createdByName: '',
            sourceId: '',
            applicationName: '',
            projectId: '',
            description: '',
            name: '',
            costCode: '',
          },
          new File([], ''),
          JobContentsSource.Estimation
        )
      );

      expect(bomService.getBomFileUploadUri).toHaveBeenCalledTimes(1);
      expect(bomService.createBomDefinition).toHaveBeenCalledTimes(1);
      expect(bomService.uploadBomFile).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.createBomDefinitionFailed({ errorMessage: 'Internal Server Error' }));
    });

    it('should GET the file upload url, then fail', () => {
      const bomService = TestBed.inject(BomService);
      const signalRService = TestBed.inject(ContentProcurementSignalrReceiverService);

      const httpErrorResponse = new HttpErrorResponse({
        error: 'Simulated error',
        status: 500,
        statusText: 'Internal Server Error',
      });

      bomService.getBomFileUploadUri = jasmine
        .createSpy('getBomFileUploadUri')
        .and.returnValue(throwError(httpErrorResponse));
      signalRService.createBomRequest = new BehaviorSubject<string>('');
      signalRService.createBomRequest.next = jasmine.createSpy('next');
      signalRService.signalRConnected$ = of(true);
      bomService.createBomDefinition = jasmine.createSpy('createBomDefinition');
      bomService.uploadBomFile = jasmine.createSpy('uploadBomFile').and.returnValue(of({}));

      let result;
      effects.createBomDefinition$.subscribe((action) => (result = action));

      actions$.next(
        SxuiProjectsActions.createBomDefinition(
          {
            createdByName: '',
            sourceId: '',
            applicationName: '',
            projectId: '',
            description: '',
            name: '',
            costCode: '',
          },
          new File([], ''),
          JobContentsSource.Estimation
        )
      );

      expect(bomService.getBomFileUploadUri).toHaveBeenCalledTimes(1);
      expect(bomService.createBomDefinition).toHaveBeenCalledTimes(0);
      expect(bomService.uploadBomFile).toHaveBeenCalledTimes(0);
      expect(result).toEqual(SxuiProjectsActions.createBomDefinitionFailed({ errorMessage: 'Internal Server Error' }));
    });

    it('should retry to GET bomFileUploadData when first attempt failed', fakeAsync(() => {
      const bomService = TestBed.inject(BomService);
      const signalRService = TestBed.inject(ContentProcurementSignalrReceiverService);

      bomService.getBomFileUploadUri = jasmine
        .createSpy('getBomFileUploadUri')
        .and.returnValue(throwError(new TimeoutError()));
      signalRService.createBomRequest = new BehaviorSubject<string>('');
      signalRService.createBomRequest.next = jasmine.createSpy('next');
      signalRService.signalRConnected$ = of(true);
      bomService.createBomDefinition = jasmine.createSpy('createBomDefinition');
      bomService.uploadBomFile = jasmine.createSpy('uploadBomFile').and.returnValue(of({}));

      let result;
      effects.createBomDefinition$.subscribe((action) => (result = action));

      actions$.next(
        SxuiProjectsActions.createBomDefinition(
          {
            createdByName: '',
            sourceId: '',
            applicationName: '',
            projectId: '',
            description: '',
            name: '',
            costCode: '',
          },
          new File([], ''),
          JobContentsSource.Estimation
        )
      );

      tick(15001);
      expect(bomService.getBomFileUploadUri).toHaveBeenCalledTimes(1);
      expect(bomService.createBomDefinition).toHaveBeenCalledTimes(0);
      expect(bomService.uploadBomFile).toHaveBeenCalledTimes(0);
    }));

    describe('loadBomLines', () => {
      it('should fetch all bomLines and dispatch loadBonLinesSuccess', () => {
        const service = TestBed.inject(BomService);

        const expectedResult = mockBomLines;
        service.getBomLinesByBomId = jasmine.createSpy('getBomLinesByBomId').and.returnValue(of(mockBomLines));
        let result;
        effects.loadBomLines$.subscribe((action) => (result = action));

        actions$.next(SxuiProjectsActions.loadBomLines({ bomId: 'id', pageNumber: 1, pageSize: 100 }));

        expect(service.getBomLinesByBomId).toHaveBeenCalledTimes(1);
        expect(result).toEqual(SxuiProjectsActions.loadBomLinesSuccess({ bomLines: expectedResult }));
      });

      it('should dispatch loadBomLinesFailure action when error is thrown from getBomLinesByBomId() on the service ', () => {
        const service = TestBed.inject(BomService);
        service.getBomLinesByBomId = jasmine.createSpy('getBomLinesByBomId').and.returnValue(throwError('error'));
        spyOn<any>(console, 'error');
        let result;
        effects.loadBomLines$.subscribe((action) => (result = action));

        actions$.next(SxuiProjectsActions.loadBomLines({ bomId: 'id', pageNumber: 1, pageSize: 100 }));

        expect(service.getBomLinesByBomId).toHaveBeenCalledTimes(1);
        expect(result).toEqual(SxuiProjectsActions.loadBomLinesFailure({ errorMessage: 'error' }));
      });
    });

    describe('loadBomLinesBatch', () => {
      it('should fetch all bomLines and dispatch loadBonLinesBatchSuccess', () => {
        const service = TestBed.inject(BomService);

        const expectedResult = mockBomLinesBatch;
        service.getBomLinesByBomLineIds = jasmine
          .createSpy('getBomLinesByBomLineIds')
          .and.returnValue(of(mockBomLinesBatch));
        let result;
        effects.loadBomLinesBatch$.subscribe((action) => (result = action));

        actions$.next(SxuiProjectsActions.loadBomLinesBatch({ request: { bomLineIds: ['id-1'] } }));

        expect(service.getBomLinesByBomLineIds).toHaveBeenCalledTimes(1);
        expect(result).toEqual(SxuiProjectsActions.loadBomLinesBatchSuccess({ batchResponse: expectedResult }));
      });

      it('should dispatch loadBomLinesBatchFailure action when error is thrown from getBomLinesByBomLineIds() on the service', () => {
        const service = TestBed.inject(BomService);
        service.getBomLinesByBomLineIds = jasmine
          .createSpy('getBomLinesByBomLineIds')
          .and.returnValue(throwError('error'));
        spyOn<any>(console, 'error');
        let result;
        effects.loadBomLinesBatch$.subscribe((action) => (result = action));

        actions$.next(SxuiProjectsActions.loadBomLinesBatch({ request: { bomLineIds: ['id-1'] } }));

        expect(service.getBomLinesByBomLineIds).toHaveBeenCalledTimes(1);
        expect(result).toEqual(SxuiProjectsActions.loadBomLinesBatchFailure({ errorMessage: 'error' }));
      });

      it('should dispatch loadBomLinesBatchFailure action when missingCount is not 0', () => {
        const service = TestBed.inject(BomService);
        mockBomLinesBatch.missingCount = 2;
        service.getBomLinesByBomLineIds = jasmine
          .createSpy('getBomLinesByBomLineIds')
          .and.returnValue(of(mockBomLinesBatch));

        let result;
        effects.loadBomLinesBatch$.subscribe((action) => (result = action));

        actions$.next(SxuiProjectsActions.loadBomLinesBatch({ request: { bomLineIds: ['id-1'] } }));

        expect(service.getBomLinesByBomLineIds).toHaveBeenCalledTimes(1);
        expect(result).toEqual(
          SxuiProjectsActions.loadBomLinesBatchFailure({ errorMessage: 'Were missed 2 items in the GET operation.' })
        );
      });
    });

    describe('updateBomLine', () => {
      it('should return an action when update bomLine got success', () => {
        const service = TestBed.inject(BomService);
        const response = {
          status: 204,
          statusText: 'No Content',
          ok: true,
          type: HttpEventType.Response,
        } as HttpResponse<Object>;

        service.updateBomLine = jasmine.createSpy('updateBomLine').and.returnValue(of(response));

        let result;
        effects.updateBomLine$.subscribe((action) => (result = action));

        actions$.next(
          SxuiProjectsActions.updateBomLine({
            bomLineId: 'id',
            operations: [{ op: 'add', path: '/costCode', value: '123' }] as UpdateBomLineRequest[],
          })
        );

        expect(service.updateBomLine).toHaveBeenCalledTimes(1);
        expect(result).toEqual(SxuiProjectsActions.updateBomLineSuccess());
      });

      it('should return an action when update bomLine got failed', () => {
        const service = TestBed.inject(BomService);
        const response = {
          status: 401,
          statusText: 'Unauthorized',
          ok: false,
          type: HttpEventType.Response,
          body: 'Error' as any,
        } as HttpResponse<Object>;

        service.updateBomLine = jasmine.createSpy('updateBomLine').and.returnValue(of(response));

        let result;
        effects.updateBomLine$.subscribe((action) => (result = action));

        actions$.next(
          SxuiProjectsActions.updateBomLine({
            bomLineId: 'id',
            operations: [{ op: 'add', path: '/costCode', value: '123' }] as UpdateBomLineRequest[],
          })
        );

        expect(service.updateBomLine).toHaveBeenCalledTimes(1);
        expect(result).toEqual(SxuiProjectsActions.updateBomLineFailure({ errorMessage: 'Error' }));
      });

      it('should dispatch updateBomLineFailure action when error is thrown from updateBomLine() on the service ', () => {
        const service = TestBed.inject(BomService);

        service.updateBomLine = jasmine.createSpy('updateBomLine').and.returnValue(throwError('error'));
        spyOn<any>(console, 'error');

        let result;
        effects.updateBomLine$.subscribe((action) => (result = action));
        actions$.next(
          SxuiProjectsActions.updateBomLine({
            bomLineId: 'id',
            operations: [{ op: 'add', path: '/costCode', value: '123' }] as UpdateBomLineRequest[],
          })
        );

        expect(service.updateBomLine).toHaveBeenCalledTimes(1);
        expect(result).toEqual(SxuiProjectsActions.updateBomLineFailure({ errorMessage: 'error' }));
      });
    });

    describe('addNewBomLines', () => {
      const mapped = {
        Description: 'itemDescription',
        Catalog: 'Catalog',
        ManufacturerName: 'ManufacturerName',
        PriceQuantity: 123,
        ProductType: 'ProductType',
        Size: 'Size',
        CrossReferences: [
          {
            source: 'Topaz',
            identifier: '123',
          },
          {
            source: 'Topaz',
            identifier: '123',
          },
        ],
      } as BomLineInterface;

      it('should return an action when update bom components got success', () => {
        const service = TestBed.inject(BomService);
        const response = {
          status: 201,
          statusText: 'No Content',
          ok: true,
          type: HttpEventType.Response,
        } as HttpResponse<Object>;

        service.addNewBomLines = jasmine.createSpy('addNewBomLine').and.returnValue(of(response));

        let result;
        effects.addNewBomLines$.subscribe((action) => (result = action));

        actions$.next(SxuiProjectsActions.addNewBomLines({ bomId: 'id', value: [mapped] }));

        expect(service.addNewBomLines).toHaveBeenCalledTimes(1);
        expect(result).toEqual(SxuiProjectsActions.addNewBomLinesSuccess());
      });

      it('should return an action when update bom components got failed', () => {
        const service = TestBed.inject(BomService);
        const response = {
          status: 401,
          statusText: 'Unauthorized',
          ok: false,
          type: HttpEventType.Response,
          body: 'Error' as any,
        } as HttpResponse<Object>;

        service.addNewBomLines = jasmine.createSpy('addNewBomLine').and.returnValue(of(response));

        let result;
        effects.addNewBomLines$.subscribe((action) => (result = action));

        actions$.next(SxuiProjectsActions.addNewBomLines({ bomId: 'id', value: [mapped] }));

        expect(service.addNewBomLines).toHaveBeenCalledTimes(1);
        expect(result).toEqual(SxuiProjectsActions.addNewBomLinesFailure({ errorMessage: 'Error' }));
      });

      it('should dispatch updateBomComponentsFailure action when error is thrown from updateBomComponents() on the service ', () => {
        const service = TestBed.inject(BomService);

        service.addNewBomLines = jasmine.createSpy('addNewBomLine').and.returnValue(throwError('error'));
        spyOn<any>(console, 'error');

        let result;
        effects.addNewBomLines$.subscribe((action) => (result = action));
        actions$.next(SxuiProjectsActions.addNewBomLines({ bomId: 'id', value: [mapped] }));

        expect(service.addNewBomLines).toHaveBeenCalledTimes(1);
        expect(result).toEqual(SxuiProjectsActions.addNewBomLinesFailure({ errorMessage: 'error' }));
      });
    });
  });

  describe('deleteBomLines', () => {
    let bomLineIds;

    it('should return an action when delete bom lines got success', () => {
      bomLineIds = ['bom-line-id-1', 'bom-line-id-2', 'bom-line-id-3'];
      const service = TestBed.inject(BomService);
      const response = {
        status: 204,
        statusText: 'No Content',
        ok: true,
        type: HttpEventType.Response,
      } as HttpResponse<Object>;

      service.batchDeleteBomLines = jasmine.createSpy('batchDeleteBomLines').and.returnValue(of(response));

      let result;
      effects.deleteBomLines$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.deleteBomLines({ operation: { Ids: bomLineIds } }));

      expect(service.batchDeleteBomLines).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.deleteBomLinesSuccess({ bomLineIds }));
    });

    it('should return an action when update bom lines got failed', () => {
      bomLineIds = ['bom-line-id-1'];
      const service = TestBed.inject(BomService);
      const response = {
        status: 401,
        statusText: 'Unauthorized',
        ok: false,
        type: HttpEventType.Response,
        body: 'Error' as any,
      } as HttpResponse<Object>;

      service.batchDeleteBomLines = jasmine.createSpy('batchDeleteBomLines').and.returnValue(of(response));

      let result;
      effects.deleteBomLines$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.deleteBomLines({ operation: { Ids: bomLineIds } }));

      expect(service.batchDeleteBomLines).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.deleteBomLinesFailure({ errorMessage: response.body }));
    });

    it('should dispatch deleteBomLinesFailure action when error is thrown from deleteBomLine() on the service ', () => {
      bomLineIds = ['bom-line-id-1'];
      const service = TestBed.inject(BomService);

      service.batchDeleteBomLines = jasmine.createSpy('batchDeleteBomLines').and.returnValue(throwError('error'));
      spyOn<any>(console, 'error');

      let result;
      effects.deleteBomLines$.subscribe((action) => (result = action));
      actions$.next(SxuiProjectsActions.deleteBomLines({ operation: { Ids: bomLineIds } }));

      expect(service.batchDeleteBomLines).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.deleteBomLinesFailure({ errorMessage: 'error' }));
    });
  });

  describe('Create new bom from a search modal', () => {
    const bomMock: AddNewBomModel = {
      projectId: 'test',
      applicationName: 'testApplicationName',
      name: 'testName',
      description: '',
    };
    const bomIdMock = 'testId';

    it('should return an action when add new bom components got success', () => {
      const service = TestBed.inject(BomService);

      service.addNewBom = jasmine.createSpy('addNewBom').and.returnValue(of({ bomId: bomIdMock }));

      let result;
      effects.createNewBom$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.addNewBom({ bom: bomMock }));

      expect(service.addNewBom).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.addNewBomSuccess({ bomId: bomIdMock }));
    });

    it('should dispatch addNewBomFailed action when error is thrown from addNewBom() on the service ', () => {
      const service = TestBed.inject(BomService);

      service.addNewBom = jasmine.createSpy('addNewBom').and.returnValue(throwError('error'));
      spyOn<any>(console, 'error');

      let result;
      effects.createNewBom$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.addNewBom({ bom: bomMock }));

      expect(service.addNewBom).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.addNewBomFailed({ errorMessage: 'error' }));
    });
  });

  describe('deleteBom', () => {
    it('should return success action if Bom has been deleted', () => {
      const bomId = 'testBomID';
      const service = TestBed.inject(BomService);
      const response = {
        status: 204,
        statusText: 'No Content',
        ok: true,
        type: HttpEventType.Response,
      } as HttpResponse<Object>;

      service.deleteBom = jasmine.createSpy('deleteBom').and.returnValue(of(response));

      let result;
      effects.deleteBom$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.deleteBom({ bomId }));

      expect(service.deleteBom).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.deleteBomSuccess({ bomId }));
    });

    it('should return error toaster, when any status, except 204 received', () => {
      const bomId = 'testBomID';
      const service = TestBed.inject(BomService);
      const response = {
        status: 201,
        ok: true,
        type: HttpEventType.Response,
      } as HttpResponse<Object>;

      service.deleteBom = jasmine.createSpy('deleteBom').and.returnValue(of(response));

      let result;
      effects.deleteBom$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.deleteBom({ bomId }));

      expect(service.deleteBom).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.deleteBomFailure({ errorMessage: '' }));
    });

    it('should return failure action if Bom delete was failed', () => {
      const bomId = 'testBomID';
      const service = TestBed.inject(BomService);

      service.deleteBom = jasmine.createSpy('deleteBom').and.returnValue(throwError('error'));
      spyOn<any>(console, 'error');

      let result;
      effects.deleteBom$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.deleteBom({ bomId }));

      expect(service.deleteBom).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.deleteBomFailure({ errorMessage: 'error' }));
    });
  });

  describe('assignProject$', () => {
    it('should get the project and dispatch a assignProjectSuccess action', () => {
      effects = TestBed.inject(SxuiProjectsEffects);
      const service = TestBed.inject(ProcurementProjectsService);
      service.assignProject = jasmine.createSpy('assignProject').and.returnValue(of(true));

      let result;
      effects.assignProject$.subscribe((action) => (result = action));
      actions$.next(SxuiProjectsActions.assignProject('bomId', 'projectId'));

      expect(service.assignProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.assignProjectSuccess());
    });

    it('should dispatch loadProjectsError action when error is thrown', () => {
      effects = TestBed.inject(SxuiProjectsEffects);
      const service = TestBed.inject(ProcurementProjectsService);
      service.assignProject = jasmine.createSpy('assignProject').and.returnValue(throwError('error'));

      let result;
      effects.assignProject$.subscribe((action) => (result = action));
      actions$.next(SxuiProjectsActions.assignProject('bomId', 'projectId'));

      expect(service.assignProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.assignProjectFailure({ errorMessage: 'error' }));
    });
  });

  describe('Refresh Prices', () => {
    const mockRefreshItemPriceView: RefreshItemPriceView = {
      componentId: 'mockComponentId',
      source: 'mockSource',
      identifier: 'mockIdentifier',
      itemDescription: 'mockItemDescription',
      size: 'mockSize',
      quantity: 1,
      uom: 1,
      distributorId: 'mockDistributorId',
      distributorName: 'mockDistributorName',
    };

    const mockRefreshItemPricesRequest: RefreshItemPricesRequest = {
      aggregateId: 'mockAggregateId',
      applicationId: 'SupplierXchange',
      items: [mockRefreshItemPriceView],
    };

    const mockRefreshItemResponse: RefreshItemResponse = { pricingRequestId: '12345' };

    it('should dispatch refreshPricesSuccess action when refresh prices got success', () => {
      const service = TestBed.inject(ContentPricingManagerService);
      let result;

      service.refreshPrices = jasmine.createSpy('refreshPrices').and.returnValue(of(mockRefreshItemResponse));

      effects.refreshPrices$.subscribe((action) => (result = action));
      actions$.next(SxuiProjectsActions.refreshPrices({ refreshItemsRequest: mockRefreshItemPricesRequest }));

      expect(service.refreshPrices).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        SxuiProjectsActions.refreshPricesSuccess({ pricingRequestId: mockRefreshItemResponse.pricingRequestId })
      );
    });

    it('should dispatch refreshPricesFailed action when error is thrown', () => {
      effects = TestBed.inject(SxuiProjectsEffects);
      const service = TestBed.inject(ContentPricingManagerService);

      service.refreshPrices = jasmine.createSpy('refreshPrices').and.returnValue(throwError('error'));
      spyOn<any>(console, 'error');

      let result;
      effects.refreshPrices$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.refreshPrices({ refreshItemsRequest: mockRefreshItemPricesRequest }));

      expect(service.refreshPrices).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.refreshPricesFailure({ errorMessage: 'error' }));
    });
  });
});
