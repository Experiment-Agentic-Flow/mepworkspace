import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ConnectViewerFeatureStateService } from './connect-viewer-feature-state.service';
import { TestBed } from '@angular/core/testing';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { OriginType, QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('ConnectViewerFeatureStateService', () => {
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let projectsFacade: ProjectsFacade;
  let modelsFacade: ModelsFacade;
  let estimatesFacade: EstimatesFacade;
  let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;

  beforeEach(() => {
    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      token$: of('auth-token'),
    });

    projectsFacade = MockService(ProjectsFacade, {
      selectedProjectId$: of('project-id'),
    });

    modelsFacade = MockService(ModelsFacade, {
      selectedConnectFileId$: of('connect-file-id'),
      models$: of([]),
    });

    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimateId$: of('estimate-id'),
    });

    quantityTakeoffManagerFacade = MockService(QuantityTakeoffManagerFacade, {
      selectedRowItem$: of(),
    });

    TestBed.configureTestingModule({
      providers: [
        ConnectViewerFeatureStateService,
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: ModelsFacade, useValue: modelsFacade },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: QuantityTakeoffManagerFacade, useValue: quantityTakeoffManagerFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ConnectViewerFeatureStateService);
    expect(subject).toBeTruthy();
  });

  describe('accessToken$', () => {
    ['token1', 'token2'].forEach((value) =>
      it(`should provide value (${value}) in accessToken$`, () => {
        const mepAuthenticateFacadeStub = TestBed.inject(MepAuthenticateFacade);
        mepAuthenticateFacadeStub.token$ = of(value);
        const subject = TestBed.inject(ConnectViewerFeatureStateService);
        subject.accessToken$.subscribe((token) => expect(token).toEqual(value));
      })
    );
  });

  describe('selectedProjectId$', () => {
    ['project-id-1', 'project-id-2'].forEach((value) =>
      it(`should provide value (${value}) in selectedProjectId$`, () => {
        const projectsFacadeStub = TestBed.inject(ProjectsFacade) as ProjectsFacade;
        projectsFacadeStub.selectedProjectId$ = of(value);
        const subject = TestBed.inject(ConnectViewerFeatureStateService);
        subject.selectedProjectId$.subscribe((selectedProjectId) => expect(selectedProjectId).toEqual(value));
      })
    );
  });
  describe('selectedConnectFileId$', () => {
    ['connect-file-id-1', 'connect-file-id-2'].forEach((value) =>
      it(`should provide value (${value}) in selectedConnectFileId$`, () => {
        const modelsFacadeStub = TestBed.inject(ModelsFacade) as ModelsFacade;
        modelsFacadeStub.selectedConnectFileId$ = of(value);
        const subject = TestBed.inject(ConnectViewerFeatureStateService);
        subject.selectedConnectFileId$.subscribe((selectedConnectFileId) =>
          expect(selectedConnectFileId).toEqual(value)
        );
      })
    );
  });
  describe('allModels$', () => {
    let models: Model3D[] = [
      {
        id: 'modelID',
        estimateId: '',
        status: '',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: '',
          name: '3D Model File Name',
          versionNumber: 1,
          isModelConverted: false,
          uploadedAt: '',
          thumbnailPath: '',
        },
        versions: [],
      },
    ];
    it(`should provide value in allModels$`, () => {
      const modelsFacadeStub = TestBed.inject(ModelsFacade) as ModelsFacade;
      modelsFacadeStub.models$ = of(models);
      const subject = TestBed.inject(ConnectViewerFeatureStateService);
      subject.allModels$.subscribe((allModels) => expect(allModels).toEqual(models));
    });
  });
  describe('selectedEstimateId$', () => {
    ['estimate-id-1', 'estimate-id-2'].forEach((value) =>
      it(`should provide value (${value}) in selectedEstimateId$`, () => {
        const estimatesFacadeStub = TestBed.inject(EstimatesFacade) as EstimatesFacade;
        estimatesFacadeStub.selectedEstimateId$ = of(value);
        const subject = TestBed.inject(ConnectViewerFeatureStateService);
        subject.selectedEstimateId$.subscribe((selectedEstimateId) => expect(selectedEstimateId).toEqual(value));
      })
    );
  });
  describe('selectedRowItem$', () => {
    let quantityTakeoffItem: QuantityTakeoffItem = {
      id: 'id',
      itemDescription: 'itemDescription',
      itemType: 'itemTypeId',
      estimateId: 'estimateId',
      connectFileId: 'connectFileId',
      model3DItemIdIndex: {
        id: 'id',
        idx: 0,
      },
      origin: OriginType.model3D,
    };
    it(`should provide value in selectedRowItem$`, () => {
      const quantityTakeoffManagerFacadeStub = TestBed.inject(
        QuantityTakeoffManagerFacade
      ) as QuantityTakeoffManagerFacade;
      quantityTakeoffManagerFacadeStub.selectedRowItem$ = of(quantityTakeoffItem);
      const subject = TestBed.inject(ConnectViewerFeatureStateService);
      subject.selectedRowItem$.subscribe((selectedRowItem) => expect(selectedRowItem).toEqual(quantityTakeoffItem));
    });
  });
});
