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

describe('AutoBranchingManager', () => {
  let annotationsApi: AnnotationsApi;
  let autoBranchingProcessor: AutoBranchingProcessor;
  let lengthTakeoffProcessor: LengthTakeoffProcessor;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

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

    TestBed.configureTestingModule({
      providers: [
        AutoBranchingManager,
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AutoBranchingProcessor, useValue: autoBranchingProcessor },
        { provide: LengthTakeoffProcessor, useValue: lengthTakeoffProcessor },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
      ],
    });
  });

  describe('connectPointsToEndpoint', () => {
    [
      [AnnotationGroupType.manualCountTakeoff, AnnotationGroupType.autoCountTakeoff, AnnotationGroupType.lengthTakeoff],
      [AnnotationGroupType.autoCountTakeoff, AnnotationGroupType.lengthTakeoff, AnnotationGroupType.manualCountTakeoff],
    ].forEach((countGroupTypes) => {
      it('should create length takeoffs for the smallest distance routes from start points to endpoint', () => {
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
                left: -99.0313391007885,
                top: 134.1610041491411,
              },
              { groupType: AnnotationGroupType.pathway, type: AnnotationType.line, left: 250, top: 350 },
              {
                groupType: AnnotationGroupType.pathway,
                type: AnnotationType.circle,
                left: -99.03133910078847,
                top: 553.5133636084427,
              },
              { groupType: AnnotationGroupType.pathway, type: AnnotationType.line, left: 250, top: 350 },
              {
                groupType: AnnotationGroupType.pathway,
                type: AnnotationType.circle,
                left: 369.46375408586607,
                top: 553.5133636084427,
              },
            ],
          },
          {
            id: 'pathwayGroupId-2',
            annotations: [
              {
                groupType: AnnotationGroupType.pathway,
                type: AnnotationType.circle,
                left: 9.327775572801329,
                top: 890.1125007276626,
              },
              { groupType: AnnotationGroupType.pathway, type: AnnotationType.line, left: 250, top: 350 },
              {
                groupType: AnnotationGroupType.pathway,
                type: AnnotationType.circle,
                left: -36.12676988174417,
                top: 1376.4761370912988,
              },
              { groupType: AnnotationGroupType.pathway, type: AnnotationType.line, left: 250, top: 350 },
              {
                groupType: AnnotationGroupType.pathway,
                type: AnnotationType.circle,
                left: 822.9641392091648,
                top: 999.2034098185716,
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
        jest.spyOn(autoBranchingProcessor, 'generateRoutesPerStartPoints').mockReturnValue({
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

        TestBed.inject(AutoBranchingManager).connectPointsToEndpoint(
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
              points: [
                { x: -99.0313391007885, y: 134.1610041491411 },
                { x: -99.03133910078847, y: 553.5133636084427 },
                { x: 369.46375408586607, y: 553.5133636084427 },
              ],
            },
            {
              id: 'pathwayGroupId-2',
              points: [
                { x: 9.327775572801329, y: 890.1125007276626 },
                { x: -36.12676988174417, y: 1376.4761370912988 },
                { x: 822.9641392091648, y: 999.2034098185716 },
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
        expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledTimes(2);
        expect(lengthTakeoffProcessor.createGroup).toHaveBeenNthCalledWith(
          1,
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
          'pending'
        );
        expect(lengthTakeoffProcessor.createGroup).toHaveBeenNthCalledWith(
          2,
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
          'pending'
        );
      });
    });

    it('should prefer pathway route when pathway is closer to start than endpoint', () => {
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
      jest.spyOn(autoBranchingProcessor, 'generateRoutesPerStartPoints').mockReturnValue({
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

      // Direct distance from start (0,0) to endpoint (100,100) is ~141.42 (100^(2)+ 100^(2) = 20000 and sqrt(20000) = 141.42)
      // Since distanceToPathway (10) < directDistance (141.42), pathway should be chosen
      TestBed.inject(AutoBranchingManager).connectPointsToEndpoint(['start'], 'endpoint', { x: 0, y: 0 });

      expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledTimes(1);
      expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledWith(pathwayPoints, 'pending');
    });

    it('should prefer orthogonal route when endpoint is closer to start than pathway', () => {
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
      jest.spyOn(autoBranchingProcessor, 'generateRoutesPerStartPoints').mockReturnValue({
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

      // Direct distance from start (0,0) to endpoint (10,10) is ~14.14
      // Since distanceToPathway (50) > directDistance (14.14), direct route should be chosen
      TestBed.inject(AutoBranchingManager).connectPointsToEndpoint(['start'], 'endpoint', { x: 0, y: 0 });

      expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledTimes(1);
      expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledWith(orthogonalPoints, 'pending');
    });

    it('should independently choose best route for each starting point', () => {
      // Multiple starting points where one should use pathway and another should use direct route
      const counts = [
        { annotations: [{ groupType: AnnotationGroupType.lengthTakeoff, id: 'endpoint', left: 100, top: 100 }] },
        { annotations: [{ groupType: AnnotationGroupType.lengthTakeoff, id: 'start1', left: 0, top: 0 }] },
        { annotations: [{ groupType: AnnotationGroupType.lengthTakeoff, id: 'start2', left: 95, top: 95 }] },
      ] as AnnotationGroup[];

      const pathwayPointsForStart1 = [
        { x: 0, y: 0 },
        { x: 50, y: 50 },
        { x: 100, y: 100 },
      ];
      const directPointsForStart1 = [
        { x: 0, y: 0 },
        { x: 100, y: 100 },
      ];
      const pathwayPointsForStart2 = [
        { x: 95, y: 95 },
        { x: 50, y: 50 },
        { x: 100, y: 100 },
      ];
      const directPointsForStart2 = [
        { x: 95, y: 95 },
        { x: 100, y: 100 },
      ];

      jest.spyOn(annotationsApi, 'annotationGroups').mockImplementation(signal(counts));
      jest.spyOn(autoBranchingProcessor, 'generateRoutesPerStartPoints').mockReturnValue({
        allRoutes: [
          [
            // Start1: pathway is closer to start (distance 10) than endpoint (distance 141.42)
            {
              startPointCoords: { x: 0, y: 0 },
              length: 150,
              pathwayId: 'pathway-1',
              points: pathwayPointsForStart1,
              distanceToPathway: 10,
            },
            {
              startPointCoords: { x: 0, y: 0 },
              length: 141.42,
              pathwayId: undefined,
              distanceToPathway: undefined,
              points: directPointsForStart1,
            },
          ],
          [
            // Start2: endpoint is closer to start (distance 7.07) than pathway (distance 60)
            {
              startPointCoords: { x: 95, y: 95 },
              length: 120,
              pathwayId: 'pathway-1',
              points: pathwayPointsForStart2,
              distanceToPathway: 60,
            },
            {
              startPointCoords: { x: 95, y: 95 },
              length: 7.07,
              pathwayId: undefined,
              distanceToPathway: undefined,
              points: directPointsForStart2,
            },
          ],
        ],
        smallestDistanceRoutes: [
          {
            startPointCoords: { x: 0, y: 0 },
            length: 150,
            pathwayId: 'pathway-1',
            points: pathwayPointsForStart1,
            distanceToPathway: 10,
          },
          {
            startPointCoords: { x: 95, y: 95 },
            length: 7.07,
            pathwayId: undefined,
            distanceToPathway: undefined,
            points: directPointsForStart2,
          },
        ],
      });

      TestBed.inject(AutoBranchingManager).connectPointsToEndpoint(['start1', 'start2'], 'endpoint', { x: 0, y: 0 });

      expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledTimes(2);
      expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledWith(pathwayPointsForStart1, 'pending');
      expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledWith(directPointsForStart2, 'pending');
    });

    describe('when pointer is not provided', () => {
      it('should save pending groups immediately', () => {
        const counts = [
          { annotations: [{ groupType: AnnotationGroupType.lengthTakeoff, id: 'endpoint', left: 100, top: 100 }] },
          { annotations: [{ groupType: AnnotationGroupType.lengthTakeoff, id: 'start', left: 0, top: 0 }] },
        ] as AnnotationGroup[];

        const points = [
          { x: 0, y: 0 },
          { x: 100, y: 100 },
        ];
        jest.spyOn(annotationsApi, 'annotationGroups').mockImplementation(signal(counts));
        jest.spyOn(autoBranchingProcessor, 'generateRoutesPerStartPoints').mockReturnValue({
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

        TestBed.inject(AutoBranchingManager).connectPointsToEndpoint(['start'], 'endpoint');

        expect(lengthTakeoffProcessor.saveAnyPendingGroups).toHaveBeenCalled();
        expect(sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo).not.toHaveBeenCalled();
      });
    });
  });
});
