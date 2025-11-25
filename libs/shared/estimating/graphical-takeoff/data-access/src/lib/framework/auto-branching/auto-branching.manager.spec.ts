import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationGroup } from 'libs/shared/estimating/annotations/model/src/lib/server/annotation-domain/annotation-group';
import { MockService } from 'ng-mocks';
import { LengthTakeoffProcessor } from '../length-takeoff/length-takeoff.processor';
import { AutoBranchingManager } from './auto-branching.manager';
import { AutoBranchingProcessor } from './auto-branching.processor';

describe('AutoBranchingManager', () => {
  let annotationsApi: AnnotationsApi;
  let autoBranchingProcessor: AutoBranchingProcessor;
  let lengthTakeoffProcessor: LengthTakeoffProcessor;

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
    });

    TestBed.configureTestingModule({
      providers: [
        AutoBranchingManager,
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AutoBranchingProcessor, useValue: autoBranchingProcessor },
        { provide: LengthTakeoffProcessor, useValue: lengthTakeoffProcessor },
      ],
    });
  });

  describe('connectPointsToEndpoint', () => {
    [AnnotationGroupType.manualCountTakeoff, AnnotationGroupType.autoCountTakeoff].forEach((countGroupType) => {
      it('should create length takeoffs for the smallest distance routes from start points to endpoint', () => {
        const counts = [
          {
            annotations: [
              { groupType: countGroupType, id: 'endpointId', left: 1016.1306626541009, top: 568.7776188974519 },
            ],
          },
          {
            annotations: [
              { groupType: countGroupType, id: 'startPointId-1', left: -1008.1489691164006, top: -192.32465004985585 },
            ],
          },
          {
            annotations: [
              { groupType: countGroupType, id: 'startPointId-2', left: -1288.640549318752, top: -283.4860546743887 },
            ],
          },
          { annotations: [{ groupType: countGroupType, id: 'otherCountId', left: 100, top: 100 }] },
        ] as AnnotationGroup[];
        const pathways = [
          {
            id: 'pathwayGroupId',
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
            ],
          },
        ] as AnnotationGroup[];
        jest
          .spyOn(annotationsApi, 'annotationGroups')
          .mockImplementation(signal([...counts, ...pathways, ...avoidanceAreas] as AnnotationGroup[]));
        jest.spyOn(autoBranchingProcessor, 'generateRoutesPerStartPoints').mockReturnValue([
          [
            {
              length: 2567.3931624514935,
              pathwayId: 'pathwayGroupId',
              points: [
                { x: -1288.640549318752, y: -283.4860546743887 },
                { x: -993.6617602153678, y: -283.4860546743887 },
                { x: -993.6617602153678, y: 283.2638689255192 },
                { x: -642.0390421626296, y: 283.2638689255192 },
                { x: -642.0390421626296, y: 134.1610041491411 },
                { x: -99.0313391007885, y: 134.1610041491411 },
                { x: -99.03133910078847, y: 553.5133636084427 },
                { x: 369.46375408586607, y: 553.5133636084427 },
                { x: 369.46375408586607, y: 568.7776188974519 },
                { x: 1016.1306626541009, y: 568.7776188974519 },
              ],
            },

            {
              length: 3157.034885544693,
              pathwayId: undefined,
              points: [
                { x: -1288.640549318752, y: -283.4860546743887 },
                { x: -1288.640549318752, y: 283.2638689255192 },
                { x: -308.4690624466057, y: 283.2638689255192 },
                { x: -308.4690624466057, y: 568.7776188974519 },
                { x: 1016.1306626541009, y: 568.7776188974519 },
              ],
            },
          ],
          [
            {
              length: 2195.7401776246093,
              pathwayId: 'pathwayGroupId',
              points: [
                { x: -1008.1489691164006, y: -192.32465004985585 },
                { x: -1008.1489691164006, y: 283.2638689255192 },
                { x: -642.0390421626296, y: 283.2638689255192 },
                { x: -642.0390421626296, y: 134.1610041491411 },
                { x: -99.0313391007885, y: 134.1610041491411 },
                { x: -99.03133910078847, y: 553.5133636084427 },
                { x: 369.46375408586607, y: 553.5133636084427 },
                { x: 369.46375408586607, y: 568.7776188974519 },
                { x: 1016.1306626541009, y: 568.7776188974519 },
              ],
            },

            {
              length: 2785.381900717809,
              pathwayId: undefined,
              points: [
                { x: -1008.1489691164006, y: -192.32465004985585 },
                { x: -1008.1489691164006, y: 568.7776188974519 },
                { x: 1016.1306626541009, y: 568.7776188974519 },
              ],
            },
          ],
        ]);

        TestBed.inject(AutoBranchingManager).connectPointsToEndpoint(
          ['startPointId-1', 'startPointId-2'],
          'endpointId'
        );

        expect(autoBranchingProcessor.generateRoutesPerStartPoints).toHaveBeenCalledWith(
          [
            { x: -1008.1489691164006, y: -192.32465004985585 },
            { x: -1288.640549318752, y: -283.4860546743887 },
          ],

          { x: 1016.1306626541009, y: 568.7776188974519 },

          [
            {
              id: 'pathwayGroupId',
              points: [
                { x: -99.0313391007885, y: 134.1610041491411 },
                { x: -99.03133910078847, y: 553.5133636084427 },
                { x: 369.46375408586607, y: 553.5133636084427 },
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
          ]
        );
        expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledTimes(2);
        expect(lengthTakeoffProcessor.createGroup).toHaveBeenNthCalledWith(1, [
          { x: -1288.640549318752, y: -283.4860546743887 },
          { x: -993.6617602153678, y: -283.4860546743887 },
          { x: -993.6617602153678, y: 283.2638689255192 },
          { x: -642.0390421626296, y: 283.2638689255192 },
          { x: -642.0390421626296, y: 134.1610041491411 },
          { x: -99.0313391007885, y: 134.1610041491411 },
          { x: -99.03133910078847, y: 553.5133636084427 },
          { x: 369.46375408586607, y: 553.5133636084427 },
          { x: 369.46375408586607, y: 568.7776188974519 },
          { x: 1016.1306626541009, y: 568.7776188974519 },
        ]);
        expect(lengthTakeoffProcessor.createGroup).toHaveBeenNthCalledWith(2, [
          { x: -1008.1489691164006, y: -192.32465004985585 },
          { x: -1008.1489691164006, y: 283.2638689255192 },
          { x: -642.0390421626296, y: 283.2638689255192 },
          { x: -642.0390421626296, y: 134.1610041491411 },
          { x: -99.0313391007885, y: 134.1610041491411 },
          { x: -99.03133910078847, y: 553.5133636084427 },
          { x: 369.46375408586607, y: 553.5133636084427 },
          { x: 369.46375408586607, y: 568.7776188974519 },
          { x: 1016.1306626541009, y: 568.7776188974519 },
        ]);
      });
    });
  });
});
