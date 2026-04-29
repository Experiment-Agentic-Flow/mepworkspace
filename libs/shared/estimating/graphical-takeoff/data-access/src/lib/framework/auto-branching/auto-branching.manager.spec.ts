import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationGroup } from 'libs/shared/estimating/annotations/model/src/lib/server/annotation-domain/annotation-group';
import { MockService } from 'ng-mocks';
import { LengthTakeoffProcessor } from '../length-takeoff/length-takeoff.processor';
import { AutoBranchingManager } from './auto-branching.manager';
import { AutoBranchingProcessor } from './auto-branching.processor';
import { SharedGraphicalTakeoffFacade } from '../../..';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { CanvasSettings, verticalLength } from '@hcworkspace/shared/estimating/user-company-settings/model';

describe('AutoBranchingManager', () => {
  let annotationsApi: AnnotationsApi;
  let autoBranchingProcessor: AutoBranchingProcessor;
  let lengthTakeoffProcessor: LengthTakeoffProcessor;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;

  beforeEach(() => {
    annotationsApi = MockService(AnnotationsApi, {
      get annotationGroups() {
        return signal([] as AnnotationGroup[]);
      },
    });

    autoBranchingProcessor = MockService(AutoBranchingProcessor, {
      generateRoutesPerStartPoints: jest.fn(),
    });

    lengthTakeoffProcessor = MockService(LengthTakeoffProcessor, {
      createGroup: jest.fn(),
      saveAnyPendingGroups: jest.fn(),
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      setAutoBranchingRoutesInfo: jest.fn(),
    });

    sharedUserCompanySettingsApi = MockService(SharedUserCompanySettingsApi, {
      canvasSettings: signal({ verticalLength: verticalLength.elevation } as CanvasSettings),
    });

    TestBed.configureTestingModule({
      providers: [
        AutoBranchingManager,
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AutoBranchingProcessor, useValue: autoBranchingProcessor },
        { provide: LengthTakeoffProcessor, useValue: lengthTakeoffProcessor },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: SharedUserCompanySettingsApi, useValue: sharedUserCompanySettingsApi },
      ],
    });
  });

  describe('connectPointsToEndpoint', () => {
    [
      [AnnotationGroupType.manualCountTakeoff, AnnotationGroupType.autoCountTakeoff, AnnotationGroupType.lengthTakeoff],
      [AnnotationGroupType.autoCountTakeoff, AnnotationGroupType.lengthTakeoff, AnnotationGroupType.manualCountTakeoff],
    ].forEach((countGroupTypes) => {
      it('should create length takeoffs for the smallest distance routes from start points to endpoint', async () => {
        const counts = [
          {
            annotations: [
              { groupType: countGroupTypes[0], id: 'endpointId', left: 1761.585208108646, top: 614.2321643519974 },
            ],
          },
          {
            annotations: [
              {
                groupType: countGroupTypes[1],
                id: 'startPointId-1',
                left: -1008.1489691164006,
                top: -192.32465004985585,
              },
            ],
          },
          {
            annotations: [
              {
                groupType: countGroupTypes[2],
                id: 'startPointId-2',
                left: -1288.640549318752,
                top: -283.4860546743887,
              },
            ],
          },
          {
            annotations: [
              { groupType: AnnotationGroupType.manualCountTakeoff, id: 'otherCountId', left: 100, top: 100 },
            ],
          },
        ] as AnnotationGroup[];
        const pathways = [
          {
            id: 'pathwayGroupId-1',
            annotations: [
              {
                groupType: AnnotationGroupType.pathway,
                type: AnnotationType.circle,
                id: 'pathway-1-circle-1',
                left: -99.0313391007885,
                top: 134.1610041491411,
                connectionIds: [{ attach: 'start', lineId: 'pathway-1-line-1' }],
              },
              {
                groupType: AnnotationGroupType.pathway,
                type: AnnotationType.line,
                id: 'pathway-1-line-1',
                left: 250,
                top: 350,
              },
              {
                groupType: AnnotationGroupType.pathway,
                type: AnnotationType.circle,
                id: 'pathway-1-circle-2',
                left: -99.03133910078847,
                top: 553.5133636084427,
                connectionIds: [
                  { attach: 'end', lineId: 'pathway-1-line-1' },
                  { attach: 'start', lineId: 'pathway-1-line-2' },
                ],
              },
              {
                groupType: AnnotationGroupType.pathway,
                type: AnnotationType.line,
                id: 'pathway-1-line-2',
                left: 250,
                top: 350,
              },
              {
                groupType: AnnotationGroupType.pathway,
                type: AnnotationType.circle,
                id: 'pathway-1-circle-3',
                left: 369.46375408586607,
                top: 553.5133636084427,
                connectionIds: [{ attach: 'end', lineId: 'pathway-1-line-2' }],
              },
            ],
          },
          {
            id: 'pathwayGroupId-2',
            annotations: [
              {
                groupType: AnnotationGroupType.pathway,
                type: AnnotationType.circle,
                id: 'pathway-2-circle-1',
                left: 9.327775572801329,
                top: 890.1125007276626,
                connectionIds: [{ attach: 'start', lineId: 'pathway-2-line-1' }],
              },
              {
                groupType: AnnotationGroupType.pathway,
                type: AnnotationType.line,
                id: 'pathway-2-line-1',
                left: 250,
                top: 350,
              },
              {
                groupType: AnnotationGroupType.pathway,
                type: AnnotationType.circle,
                id: 'pathway-2-circle-2',
                left: -36.12676988174417,
                top: 1376.4761370912988,
                connectionIds: [
                  { attach: 'end', lineId: 'pathway-2-line-1' },
                  { attach: 'start', lineId: 'pathway-2-line-2' },
                ],
              },
              {
                groupType: AnnotationGroupType.pathway,
                type: AnnotationType.line,
                id: 'pathway-2-line-2',
                left: 250,
                top: 350,
              },
              {
                groupType: AnnotationGroupType.pathway,
                type: AnnotationType.circle,
                id: 'pathway-2-circle-3',
                left: 822.9641392091648,
                top: 999.2034098185716,
                connectionIds: [{ attach: 'end', lineId: 'pathway-2-line-2' }],
              },
            ],
          },
        ] as AnnotationGroup[];
        const avoidanceAreas = [
          {
            annotations: [
              {
                groupType: AnnotationGroupType.avoidanceArea,
                points: [
                  { x: -983.6617602153678, y: 273.2638689255192 },
                  { x: -298.4690624466057, y: -60.40753066880109 },
                  { x: -362.5556144263603, y: -301.3294607019652 },
                  { x: -598.8714039000445, y: -328.6978817545968 },
                  { x: -632.0390421626296, y: -522.2736564294499 },
                ],
              },
              {
                groupType: AnnotationGroupType.avoidanceArea,
                points: [
                  { x: 836.6005028455288, y: 676.4761370912988 },
                  { x: 1286.600502845528, y: 1476.4761370912988 },
                  { x: 1613.8732301182558, y: 408.2943189094806 },
                  { x: 1036.6005028455288, y: 90.11250072766245 },
                  { x: 1063.8732301182558, y: 321.9306825458443 },
                ],
              },
            ],
          },
        ] as AnnotationGroup[];
        jest
          .spyOn(annotationsApi, 'annotationGroups')
          .mockImplementation(signal([...counts, ...pathways, ...avoidanceAreas] as AnnotationGroup[]));
        jest.spyOn(autoBranchingProcessor, 'generateRoutesPerStartPoints').mockResolvedValue({
          allRoutes: [
            [
              {
                startPointCoords: { x: 0, y: 0 },
                length: 4305.103979122144,
                pathwayId: 'pathwayGroupId-1',
                distanceToPathway: 1000,
                points: [
                  { x: -1288.640549318752, y: -283.4860546743887 },
                  { x: -993.6617602153678, y: -283.4860546743887 },
                  { x: -993.6617602153678, y: 283.2638689255192 },
                  { x: -642.0390421626296, y: 283.2638689255192 },
                  { x: -642.0390421626296, y: 134.1610041491411 },
                  { x: -99.0313391007885, y: 134.1610041491411 },
                  { x: -99.03133910078847, y: 553.5133636084427 },
                  { x: 369.46375408586607, y: 553.5133636084427 },
                  { x: 369.46375408586607, y: 80.11250072766245 },
                  { x: 1761.585208108646, y: 80.11250072766245 },
                  { x: 1761.585208108646, y: 614.2321643519974 },
                ],
              },
              {
                startPointCoords: { x: 0, y: 0 },
                length: 4769.704649205114,
                pathwayId: 'pathwayGroupId-2',
                distanceToPathway: 1200,
                points: [
                  { x: -1288.640549318752, y: -283.4860546743887 },
                  { x: -1288.640549318752, y: 890.1125007276626 },
                  { x: 9.327775572801329, y: 890.1125007276626 },
                  { x: -36.12676988174417, y: 1376.4761370912988 },
                  { x: 822.9641392091648, y: 999.2034098185716 },
                  { x: 822.9641392091648, y: 1486.4761370912988 },
                  { x: 1603.8732301182558, y: 1486.4761370912988 },
                  { x: 1603.8732301182558, y: 614.2321643519974 },
                  { x: 1761.585208108646, y: 614.2321643519974 },
                ],
              },
              {
                startPointCoords: { x: 0, y: 0 },
                length: 4354.246712849497,
                pathwayId: undefined,
                distanceToPathway: undefined,
                points: [
                  { x: -1288.640549318752, y: -283.4860546743887 },
                  { x: -1288.640549318752, y: 283.2638689255192 },
                  { x: -372.5556144263603, y: 283.2638689255192 },
                  { x: -372.5556144263603, y: 80.11250072766245 },
                  { x: 1761.585208108646, y: 80.11250072766245 },
                  { x: 1761.585208108646, y: 614.2321643519974 },
                ],
              },
            ],
            [
              {
                startPointCoords: { x: 0, y: 0 },
                length: 3933.45099429526,
                pathwayId: 'pathwayGroupId-1',
                distanceToPathway: 800,
                points: [
                  { x: -1008.1489691164006, y: -192.32465004985585 },
                  { x: -1008.1489691164006, y: 283.2638689255192 },
                  { x: -642.0390421626296, y: 283.2638689255192 },
                  { x: -642.0390421626296, y: 134.1610041491411 },
                  { x: -99.0313391007885, y: 134.1610041491411 },
                  { x: -99.03133910078847, y: 553.5133636084427 },
                  { x: 369.46375408586607, y: 553.5133636084427 },
                  { x: 369.46375408586607, y: 80.11250072766245 },
                  { x: 1761.585208108646, y: 80.11250072766245 },
                  { x: 1761.585208108646, y: 614.2321643519974 },
                ],
              },
              {
                startPointCoords: { x: 0, y: 0 },
                length: 4398.05166437823,
                pathwayId: 'pathwayGroupId-2',
                distanceToPathway: 1100,
                points: [
                  { x: -1008.1489691164006, y: -192.32465004985585 },
                  { x: -1008.1489691164006, y: 890.1125007276626 },
                  { x: 9.327775572801329, y: 890.1125007276626 },
                  { x: -36.12676988174417, y: 1376.4761370912988 },
                  { x: 822.9641392091648, y: 999.2034098185716 },
                  { x: 822.9641392091648, y: 1486.4761370912988 },
                  { x: 1603.8732301182558, y: 1486.4761370912988 },
                  { x: 1603.8732301182558, y: 614.2321643519974 },
                  { x: 1761.585208108646, y: 614.2321643519974 },
                ],
              },
              {
                startPointCoords: { x: 0, y: 0 },
                length: 3982.593728022613,
                pathwayId: undefined,
                distanceToPathway: undefined,
                points: [
                  { x: -1008.1489691164006, y: -192.32465004985585 },
                  { x: -1008.1489691164006, y: 283.2638689255192 },
                  { x: -372.5556144263603, y: 283.2638689255192 },
                  { x: -372.5556144263603, y: 80.11250072766245 },
                  { x: 1761.585208108646, y: 80.11250072766245 },
                  { x: 1761.585208108646, y: 614.2321643519974 },
                ],
              },
            ],
          ],
          smallestDistanceRoutes: [
            {
              startPointCoords: { x: -1288.640549318752, y: -283.4860546743887 },
              length: 4305.103979122144,
              pathwayId: 'pathwayGroupId-1',
              distanceToPathway: 1000,
              points: [
                { x: -1288.640549318752, y: -283.4860546743887 },
                { x: -993.6617602153678, y: -283.4860546743887 },
                { x: -993.6617602153678, y: 283.2638689255192 },
                { x: -642.0390421626296, y: 283.2638689255192 },
                { x: -642.0390421626296, y: 134.1610041491411 },
                { x: -99.0313391007885, y: 134.1610041491411 },
                { x: -99.03133910078847, y: 553.5133636084427 },
                { x: 369.46375408586607, y: 553.5133636084427 },
                { x: 369.46375408586607, y: 80.11250072766245 },
                { x: 1761.585208108646, y: 80.11250072766245 },
                { x: 1761.585208108646, y: 614.2321643519974 },
              ],
            },
            {
              startPointCoords: { x: -1008.1489691164006, y: -192.32465004985585 },
              length: 3933.45099429526,
              pathwayId: 'pathwayGroupId-1',
              distanceToPathway: 800,
              points: [
                { x: -1008.1489691164006, y: -192.32465004985585 },
                { x: -1008.1489691164006, y: 283.2638689255192 },
                { x: -642.0390421626296, y: 283.2638689255192 },
                { x: -642.0390421626296, y: 134.1610041491411 },
                { x: -99.0313391007885, y: 134.1610041491411 },
                { x: -99.03133910078847, y: 553.5133636084427 },
                { x: 369.46375408586607, y: 553.5133636084427 },
                { x: 369.46375408586607, y: 80.11250072766245 },
                { x: 1761.585208108646, y: 80.11250072766245 },
                { x: 1761.585208108646, y: 614.2321643519974 },
              ],
            },
          ],
        });

        await TestBed.inject(AutoBranchingManager).connectPointsToEndpoint(
          ['startPointId-1', 'startPointId-2'],
          'endpointId',
          { x: 0, y: 0 }
        );

        expect(autoBranchingProcessor.generateRoutesPerStartPoints).toHaveBeenCalledWith(
          [
            { x: -1008.1489691164006, y: -192.32465004985585 },
            { x: -1288.640549318752, y: -283.4860546743887 },
          ],

          { x: 1761.585208108646, y: 614.2321643519974 },

          [
            {
              id: 'pathwayGroupId-1',
              segments: [
                {
                  start: { x: -99.0313391007885, y: 134.1610041491411 },
                  end: { x: -99.03133910078847, y: 553.5133636084427 },
                },
                {
                  start: { x: -99.03133910078847, y: 553.5133636084427 },
                  end: { x: 369.46375408586607, y: 553.5133636084427 },
                },
              ],
            },
            {
              id: 'pathwayGroupId-2',
              segments: [
                {
                  start: { x: 9.327775572801329, y: 890.1125007276626 },
                  end: { x: -36.12676988174417, y: 1376.4761370912988 },
                },
                {
                  start: { x: -36.12676988174417, y: 1376.4761370912988 },
                  end: { x: 822.9641392091648, y: 999.2034098185716 },
                },
              ],
            },
          ],

          [
            [
              { x: -983.6617602153678, y: 273.2638689255192 },
              { x: -298.4690624466057, y: -60.40753066880109 },
              { x: -362.5556144263603, y: -301.3294607019652 },
              { x: -598.8714039000445, y: -328.6978817545968 },
              { x: -632.0390421626296, y: -522.2736564294499 },
            ],
            [
              { x: 836.6005028455288, y: 676.4761370912988 },
              { x: 1286.600502845528, y: 1476.4761370912988 },
              { x: 1613.8732301182558, y: 408.2943189094806 },
              { x: 1036.6005028455288, y: 90.11250072766245 },
              { x: 1063.8732301182558, y: 321.9306825458443 },
            ],
          ]
        );
        expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledWith(
          [
            [
              { x: -1288.640549318752, y: -283.4860546743887 },
              { x: -993.6617602153678, y: -283.4860546743887 },
              { x: -993.6617602153678, y: 283.2638689255192 },
              { x: -642.0390421626296, y: 283.2638689255192 },
              { x: -642.0390421626296, y: 134.1610041491411 },
              { x: -99.0313391007885, y: 134.1610041491411 },
              { x: -99.03133910078847, y: 553.5133636084427 },
              { x: 369.46375408586607, y: 553.5133636084427 },
              { x: 369.46375408586607, y: 80.11250072766245 },
              { x: 1761.585208108646, y: 80.11250072766245 },
              { x: 1761.585208108646, y: 614.2321643519974 },
            ],
            [
              { x: -1008.1489691164006, y: -192.32465004985585 },
              { x: -1008.1489691164006, y: 283.2638689255192 },
              { x: -642.0390421626296, y: 283.2638689255192 },
              { x: -642.0390421626296, y: 134.1610041491411 },
              { x: -99.0313391007885, y: 134.1610041491411 },
              { x: -99.03133910078847, y: 553.5133636084427 },
              { x: 369.46375408586607, y: 553.5133636084427 },
              { x: 369.46375408586607, y: 80.11250072766245 },
              { x: 1761.585208108646, y: 80.11250072766245 },
              { x: 1761.585208108646, y: 614.2321643519974 },
            ],
          ],
          { lastPointAdder: undefined }
        );
      });
    });

    it('should prefer pathway route when pathway is closer to start than endpoint', async () => {
      const counts = [
        { annotations: [{ groupType: AnnotationGroupType.lengthTakeoff, id: 'endpoint', left: 100, top: 100 }] },
        { annotations: [{ groupType: AnnotationGroupType.lengthTakeoff, id: 'start', left: 0, top: 0 }] },
      ] as AnnotationGroup[];

      const pathwayPoints = [
        { x: 0, y: 0 },
        { x: 50, y: 50 },
        { x: 100, y: 100 },
      ];
      const orthogonalPoints = [
        { x: 0, y: 0 },
        { x: 100, y: 100 },
      ];

      jest.spyOn(annotationsApi, 'annotationGroups').mockImplementation(signal(counts));
      jest.spyOn(autoBranchingProcessor, 'generateRoutesPerStartPoints').mockResolvedValue({
        allRoutes: [
          [
            {
              startPointCoords: { x: 0, y: 0 },
              length: 100,
              pathwayId: 'pathway-1',
              points: pathwayPoints,
              distanceToPathway: 10,
            },
            {
              startPointCoords: { x: 0, y: 0 },
              length: 141.42,
              pathwayId: undefined,
              distanceToPathway: undefined,
              points: orthogonalPoints,
            },
          ],
        ],
        // Direct distance from start (0,0) to endpoint (100,100) is ~141.42 (100^(2)+ 100^(2) = 20000 and sqrt(20000) = 141.42)
        // Since distanceToPathway (10) < directDistance (141.42), pathway should be chosen
        smallestDistanceRoutes: [
          {
            startPointCoords: { x: 0, y: 0 },
            length: 100,
            pathwayId: 'pathway-1',
            points: pathwayPoints,
            distanceToPathway: 10,
          },
        ],
      });

      await TestBed.inject(AutoBranchingManager).connectPointsToEndpoint(['start'], 'endpoint', { x: 0, y: 0 });

      expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledTimes(1);
      expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledWith([pathwayPoints], { lastPointAdder: undefined });
    });

    it('should prefer orthogonal route when endpoint is closer to start than pathway', async () => {
      const counts = [
        { annotations: [{ groupType: AnnotationGroupType.lengthTakeoff, id: 'endpoint', left: 10, top: 10 }] },
        { annotations: [{ groupType: AnnotationGroupType.lengthTakeoff, id: 'start', left: 0, top: 0 }] },
      ] as AnnotationGroup[];

      const pathwayPoints = [
        { x: 0, y: 0 },
        { x: 50, y: 50 },
        { x: 10, y: 10 },
      ];
      const orthogonalPoints = [
        { x: 0, y: 0 },
        { x: 10, y: 10 },
      ];

      jest.spyOn(annotationsApi, 'annotationGroups').mockImplementation(signal(counts));
      jest.spyOn(autoBranchingProcessor, 'generateRoutesPerStartPoints').mockResolvedValue({
        allRoutes: [
          [
            {
              startPointCoords: { x: 0, y: 0 },
              length: 100,
              pathwayId: 'pathway-1',
              points: pathwayPoints,
              distanceToPathway: 50,
            },
            {
              startPointCoords: { x: 0, y: 0 },
              length: 14.14,
              pathwayId: undefined,
              distanceToPathway: undefined,
              points: orthogonalPoints,
            },
          ],
        ],
        // Direct distance from start (0,0) to endpoint (10,10) is ~14.14
        // Since distanceToPathway (50) > directDistance (14.14), direct route should be chosen
        smallestDistanceRoutes: [
          {
            startPointCoords: { x: 0, y: 0 },
            length: 14.14,
            pathwayId: undefined,
            distanceToPathway: undefined,
            points: orthogonalPoints,
          },
        ],
      });

      await TestBed.inject(AutoBranchingManager).connectPointsToEndpoint(['start'], 'endpoint', { x: 0, y: 0 });

      expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledTimes(1);
      expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledWith([orthogonalPoints], {
        lastPointAdder: undefined,
      });
    });

    describe('when pointer is not provided', () => {
      it('should save pending groups immediately', async () => {
        const counts = [
          { annotations: [{ groupType: AnnotationGroupType.lengthTakeoff, id: 'endpoint', left: 100, top: 100 }] },
          { annotations: [{ groupType: AnnotationGroupType.lengthTakeoff, id: 'start', left: 0, top: 0 }] },
        ] as AnnotationGroup[];

        const points = [
          { x: 0, y: 0 },
          { x: 100, y: 100 },
        ];
        jest.spyOn(annotationsApi, 'annotationGroups').mockImplementation(signal(counts));
        jest.spyOn(autoBranchingProcessor, 'generateRoutesPerStartPoints').mockResolvedValue({
          allRoutes: [
            [
              {
                startPointCoords: { x: 0, y: 0 },
                length: 100,
                pathwayId: 'pathway-1',
                points,
                distanceToPathway: 10,
              },
            ],
          ],
          smallestDistanceRoutes: [
            {
              startPointCoords: { x: 0, y: 0 },
              length: 100,
              pathwayId: 'pathway-1',
              points,
              distanceToPathway: 10,
            },
          ],
        });

        await TestBed.inject(AutoBranchingManager).connectPointsToEndpoint(['start'], 'endpoint');

        expect(lengthTakeoffProcessor.saveAnyPendingGroups).toHaveBeenCalled();
        expect(sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo).not.toHaveBeenCalled();
      });
    });

    describe('lastPointAdder', () => {
      it('should pass adder value from endpoint annotation when verticalLength is adder', async () => {
        jest
          .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
          .mockImplementation(signal({ verticalLength: verticalLength.adder } as CanvasSettings));

        const counts = [
          {
            annotations: [
              {
                groupType: AnnotationGroupType.manualCountTakeoff,
                id: 'endpoint',
                left: 100,
                top: 100,
                endPoint: { name: 'endPoint', adder: 25 },
              },
            ],
          },
          {
            annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, id: 'start', left: 0, top: 0 }],
          },
        ] as AnnotationGroup[];

        const points = [
          { x: 0, y: 0 },
          { x: 100, y: 100 },
        ];
        jest.spyOn(annotationsApi, 'annotationGroups').mockImplementation(signal(counts));
        jest.spyOn(autoBranchingProcessor, 'generateRoutesPerStartPoints').mockResolvedValue({
          allRoutes: [
            [
              {
                startPointCoords: { x: 0, y: 0 },
                length: 100,
                pathwayId: undefined,
                distanceToPathway: undefined,
                points,
              },
            ],
          ],
          smallestDistanceRoutes: [
            {
              startPointCoords: { x: 0, y: 0 },
              length: 100,
              pathwayId: undefined,
              distanceToPathway: undefined,
              points,
            },
          ],
        });

        await TestBed.inject(AutoBranchingManager).connectPointsToEndpoint(['start'], 'endpoint');

        expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledWith([points], { lastPointAdder: 25 });
      });

      it('should pass undefined adder when verticalLength is not adder', async () => {
        jest
          .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
          .mockImplementation(signal({ verticalLength: verticalLength.elevation } as CanvasSettings));

        const counts = [
          {
            annotations: [
              {
                groupType: AnnotationGroupType.manualCountTakeoff,
                id: 'endpoint',
                left: 100,
                top: 100,
                endPoint: { name: 'endPoint', adder: 25 },
              },
            ],
          },
          {
            annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, id: 'start', left: 0, top: 0 }],
          },
        ] as AnnotationGroup[];

        const points = [
          { x: 0, y: 0 },
          { x: 100, y: 100 },
        ];
        jest.spyOn(annotationsApi, 'annotationGroups').mockImplementation(signal(counts));
        jest.spyOn(autoBranchingProcessor, 'generateRoutesPerStartPoints').mockResolvedValue({
          allRoutes: [
            [
              {
                startPointCoords: { x: 0, y: 0 },
                length: 100,
                pathwayId: undefined,
                distanceToPathway: undefined,
                points,
              },
            ],
          ],
          smallestDistanceRoutes: [
            {
              startPointCoords: { x: 0, y: 0 },
              length: 100,
              pathwayId: undefined,
              distanceToPathway: undefined,
              points,
            },
          ],
        });

        await TestBed.inject(AutoBranchingManager).connectPointsToEndpoint(['start'], 'endpoint');

        expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledWith([points], { lastPointAdder: undefined });
      });

      it('should pass adder from autoCountTakeoff endpoint', async () => {
        jest
          .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
          .mockImplementation(signal({ verticalLength: verticalLength.adder } as CanvasSettings));

        const counts = [
          {
            annotations: [
              {
                groupType: AnnotationGroupType.autoCountTakeoff,
                id: 'endpoint',
                left: 100,
                top: 100,
                endPoint: { name: 'endPoint', adder: 10 },
              },
            ],
          },
          {
            annotations: [{ groupType: AnnotationGroupType.autoCountTakeoff, id: 'start', left: 0, top: 0 }],
          },
        ] as AnnotationGroup[];

        const points = [
          { x: 0, y: 0 },
          { x: 100, y: 100 },
        ];
        jest.spyOn(annotationsApi, 'annotationGroups').mockImplementation(signal(counts));
        jest.spyOn(autoBranchingProcessor, 'generateRoutesPerStartPoints').mockResolvedValue({
          allRoutes: [
            [
              {
                startPointCoords: { x: 0, y: 0 },
                length: 100,
                pathwayId: undefined,
                distanceToPathway: undefined,
                points,
              },
            ],
          ],
          smallestDistanceRoutes: [
            {
              startPointCoords: { x: 0, y: 0 },
              length: 100,
              pathwayId: undefined,
              distanceToPathway: undefined,
              points,
            },
          ],
        });

        await TestBed.inject(AutoBranchingManager).connectPointsToEndpoint(['start'], 'endpoint');

        expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledWith([points], { lastPointAdder: 10 });
      });

      it('should include lastPointAdder in setAutoBranchingRoutesInfo when pointer is provided', async () => {
        jest
          .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
          .mockImplementation(signal({ verticalLength: verticalLength.adder } as CanvasSettings));

        const counts = [
          {
            annotations: [
              {
                groupType: AnnotationGroupType.manualCountTakeoff,
                id: 'endpoint',
                left: 100,
                top: 100,
                endPoint: { name: 'endPoint', adder: 15 },
              },
            ],
          },
          {
            annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, id: 'start', left: 0, top: 0 }],
          },
        ] as AnnotationGroup[];

        const points = [
          { x: 0, y: 0 },
          { x: 100, y: 100 },
        ];
        jest.spyOn(annotationsApi, 'annotationGroups').mockImplementation(signal(counts));
        jest.spyOn(autoBranchingProcessor, 'generateRoutesPerStartPoints').mockResolvedValue({
          allRoutes: [
            [
              {
                startPointCoords: { x: 0, y: 0 },
                length: 100,
                pathwayId: undefined,
                distanceToPathway: undefined,
                points,
              },
            ],
          ],
          smallestDistanceRoutes: [
            {
              startPointCoords: { x: 0, y: 0 },
              length: 100,
              pathwayId: undefined,
              distanceToPathway: undefined,
              points,
            },
          ],
        });

        await TestBed.inject(AutoBranchingManager).connectPointsToEndpoint(['start'], 'endpoint', { x: 50, y: 50 });

        expect(sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo).toHaveBeenCalledWith(
          expect.objectContaining({ lastPointAdder: 15 })
        );
      });
    });
  });
});
