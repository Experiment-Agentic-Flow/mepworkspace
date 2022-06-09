/* eslint-disable @typescript-eslint/consistent-type-assertions */
import { TestBed, inject } from '@angular/core/testing';
import { Catalog, ItemMeasureType, Origin } from '@hcworkspace/data-models/estimate-models';
import { AutomaticFittingsSolverService } from './automatic-fittings-solver.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { NodeSolverService } from './nodesolver.service';

describe('AutomaticFittingsSolverService', () => {
  let automaticFittingsSolverService: AutomaticFittingsSolverService;

  const translocoServiceStub: TranslocoService = <any>{
    translate(item) {
      return item;
    },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(() => {
    const nodeSolverServiceStub = <any>{
      getNode: () => of([]),
    };
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: NodeSolverService, useFactory: () => nodeSolverServiceStub },
        AutomaticFittingsSolverService,
      ],
    });
    automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);
  });

  it('should be created', inject([AutomaticFittingsSolverService], (service: AutomaticFittingsSolverService) => {
    expect(service).toBeTruthy();
  }));

  it('should return empty bends list when the annotationGroup input is null', () => {
    const estimateLineItem = <any>{
      itemDescription: 'not needed',
      drawingId: 'drawingId',
      drawingName: 'monalisa',
      manufacturer: 'the best in town',
      material: 'leather',
      sizeString: 'xl',
      wbsMetadata: {},
      workBreakdown1: 'workbreakdown1',
      workBreakdown2: 'workbreakdown2',
      workBreakdown3: 'workbreakdown3',
      workBreakdown4: 'workbreakdown4',
    };

    let bends = null;
    automaticFittingsSolverService.generateAutomaticFittings(null, estimateLineItem).subscribe((af) => (bends = af));

    expect(bends.length).toEqual(0);
  });

  it('should return empty bends list when the annotations list is null', () => {
    const estimateLineItem = <any>{
      itemDescription: 'not needed',
      drawingId: 'drawingId',
      drawingName: 'monalisa',
      manufacturer: 'the best in town',
      material: 'leather',
      sizeString: 'xl',
      wbsMetadata: {},
      workBreakdown1: 'workbreakdown1',
      workBreakdown2: 'workbreakdown2',
      workBreakdown3: 'workbreakdown3',
      workBreakdown4: 'workbreakdown4',
    };

    const annotationGroup = <any>{
      annotations: null,
    };

    let bends = null;
    automaticFittingsSolverService
      .generateAutomaticFittings(annotationGroup, estimateLineItem)
      .subscribe((af) => (bends = af));

    expect(bends.length).toEqual(0);
  });

  it('should return empty bends list when the estimateLineItem input is null', () => {
    const annotationGroup = <any>{
      id: '33131b45-eba7-a4ff-b407-342ecdbca940',
      annotations: [
        {
          type: 'circle',
          connectionIds: [
            {
              attach: 'start',
              lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
              mirrorObjId: null,
            },
          ],
          counted: true,
        },
        {
          type: 'line',
          id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
          x1: -74.54971704749374,
          x2: 74.54971704749374,
          y1: 0,
          y2: 0,
        },
        {
          type: 'circle',
          connectionIds: [
            {
              attach: 'end',
              lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
              mirrorObjId: null,
            },
            {
              attach: 'start',
              lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
              mirrorObjId: null,
            },
          ],
          counted: true,
        },
        {
          type: 'line',
          id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
          x1: -49.79586346126092,
          x2: 49.79586346126092,
          y1: 49.79586346126092,
          y2: -49.79586346126092,
        },
        {
          type: 'circle',
          connectionIds: [
            {
              attach: 'end',
              lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
              mirrorObjId: null,
            },
            {
              attach: 'start',
              lineId: '719faf3a-362d-d821-698a-91850d43724a',
              mirrorObjId: null,
            },
          ],
          counted: true,
        },
        {
          type: 'line',
          id: '719faf3a-362d-d821-698a-91850d43724a',
          x1: 0,
          x2: 0,
          y1: -54.470589529609406,
          y2: 54.470589529609406,
        },
        {
          type: 'circle',
          connectionIds: [
            {
              attach: 'end',
              lineId: '719faf3a-362d-d821-698a-91850d43724a',
              mirrorObjId: null,
            },
            {
              attach: 'start',
              lineId: '0b176f33-241a-6c71-85f7-32ab2728e151',
              mirrorObjId: null,
            },
          ],
          counted: true,
        },
      ],
    };

    let bends = null;
    automaticFittingsSolverService.generateAutomaticFittings(annotationGroup, null).subscribe((af) => (bends = af));

    expect(bends.length).toEqual(0);
  });

  it('should return empty bends list when the annotations list is empty', () => {
    const estimateLineItem = <any>{
      itemDescription: 'not needed',
      drawingId: 'drawingId',
      drawingName: 'monalisa',
      manufacturer: 'the best in town',
      material: 'leather',
      sizeString: 'xl',
      wbsMetadata: {},
      workBreakdown1: 'workbreakdown1',
      workBreakdown2: 'workbreakdown2',
      workBreakdown3: 'workbreakdown3',
      workBreakdown4: 'workbreakdown4',
    };

    const annotationGroup = <any>{
      annotations: [],
    };

    let bends = null;
    automaticFittingsSolverService
      .generateAutomaticFittings(annotationGroup, estimateLineItem)
      .subscribe((af) => (bends = af));

    expect(bends.length).toEqual(0);
  });

  describe('bend angle computation logic', () => {
    it('should not return a bend if the angle between the line annotations is lower than 22.5 degrees', () => {
      const annotationGroup = <any>{
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'start',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: Math.cos(157.6 * 0.0174533),
            x2: 0,
            y1: Math.sin(157.6 * 0.0174533),
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: 0,
            x2: 1,
            y1: 0,
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
        ],
      };

      const estimateLineItem = <any>{
        itemDescription: 'not needed',
        drawingId: 'drawingId',
        drawingName: 'monalisa',
        manufacturer: 'the best in town',
        material: 'leather',
        sizeString: 'xl',
        wbsMetadata: {},
        workBreakdown1: 'workbreakdown1',
        workBreakdown2: 'workbreakdown2',
        workBreakdown3: 'workbreakdown3',
        workBreakdown4: 'workbreakdown4',
      };

      let bends = null;
      automaticFittingsSolverService
        .generateAutomaticFittings(annotationGroup, estimateLineItem)
        .subscribe((af) => (bends = af));

      expect(bends.length).toEqual(0);
    });

    it('should return a bend of 45 degrees if the angle between the line annotations is inside <22.5; 67.5> degrees inverval - assure beggining of the interval', () => {
      const annotationGroup = <any>{
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'start',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: Math.cos(157.49 * 0.0174533),
            x2: 0,
            y1: Math.sin(157.49 * 0.0174533),
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: 0,
            x2: 1,
            y1: 0,
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
        ],
      };

      const estimateLineItem = <any>{
        itemDescription: 'not needed',
        drawingId: 'drawingId',
        drawingName: 'monalisa',
        manufacturer: 'the best in town',
        material: 'leather',
        sizeString: 'xl',
        wbsMetadata: {},
        workBreakdown1: 'workbreakdown1',
        workBreakdown2: 'workbreakdown2',
        workBreakdown3: 'workbreakdown3',
        workBreakdown4: 'workbreakdown4',
      };

      const bendKey = 'graphicalTakeoff.automaticFittings.bend';
      const degreeKey = 'graphicalTakeoff.automaticFittings.degree';

      let bends = null;
      automaticFittingsSolverService
        .generateAutomaticFittings(annotationGroup, estimateLineItem)
        .subscribe((af) => (bends = af));

      expect(bends.length).toEqual(1);
      expect(bends[0].itemDescription).toEqual(
        `${bendKey} 45 ${degreeKey} | ${estimateLineItem.itemDescription} | ${estimateLineItem.sizeString}`
      );
    });

    it('should return a bend of 45 degrees if the angle between the line annotations is inside <22.5; 67.5> degrees inverval - assure end of the interval', () => {
      const annotationGroup = <any>{
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'start',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: Math.cos(112.6 * 0.0174533),
            x2: 0,
            y1: Math.sin(112.6 * 0.0174533),
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: 0,
            x2: 1,
            y1: 0,
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
        ],
      };

      const estimateLineItem = <any>{
        itemDescription: 'not needed',
        drawingId: 'drawingId',
        drawingName: 'monalisa',
        manufacturer: 'the best in town',
        material: 'leather',
        sizeString: 'xl',
        wbsMetadata: {},
        workBreakdown1: 'workbreakdown1',
        workBreakdown2: 'workbreakdown2',
        workBreakdown3: 'workbreakdown3',
        workBreakdown4: 'workbreakdown4',
      };

      const bendKey = 'graphicalTakeoff.automaticFittings.bend';
      const degreeKey = 'graphicalTakeoff.automaticFittings.degree';

      let bends = null;
      automaticFittingsSolverService
        .generateAutomaticFittings(annotationGroup, estimateLineItem)
        .subscribe((af) => (bends = af));

      expect(bends.length).toEqual(1);
      expect(bends[0].itemDescription).toEqual(
        `${bendKey} 45 ${degreeKey} | ${estimateLineItem.itemDescription} | ${estimateLineItem.sizeString}`
      );
    });

    it('should return a 90 degrees bend if the angle between the line annotations is higher than 67.5 degrees', () => {
      const annotationGroup = <any>{
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'start',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: Math.cos(112.49 * 0.0174533),
            x2: 0,
            y1: Math.sin(112.49 * 0.0174533),
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: 0,
            x2: 1,
            y1: 0,
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
        ],
      };

      const estimateLineItem = <any>{
        itemDescription: 'not needed',
        drawingId: 'drawingId',
        drawingName: 'monalisa',
        manufacturer: 'the best in town',
        material: 'leather',
        sizeString: 'xl',
        wbsMetadata: {},
        workBreakdown1: 'workbreakdown1',
        workBreakdown2: 'workbreakdown2',
        workBreakdown3: 'workbreakdown3',
        workBreakdown4: 'workbreakdown4',
      };

      const bendKey = 'graphicalTakeoff.automaticFittings.bend';
      const degreeKey = 'graphicalTakeoff.automaticFittings.degree';

      let bends = null;
      automaticFittingsSolverService
        .generateAutomaticFittings(annotationGroup, estimateLineItem)
        .subscribe((af) => (bends = af));

      expect(bends.length).toEqual(1);
      expect(bends[0].itemDescription).toEqual(
        `${bendKey} 90 ${degreeKey} | ${estimateLineItem.itemDescription} | ${estimateLineItem.sizeString}`
      );
    });
  });

  describe('bend detection logic', () => {
    it('should return the correct number of bends when there are just counted circles into the annotation group', () => {
      const annotationGroup = <any>{
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'start',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: -74.54971704749374,
            x2: 74.54971704749374,
            y1: 0,
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: -49.79586346126092,
            x2: 49.79586346126092,
            y1: 49.79586346126092,
            y2: -49.79586346126092,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '719faf3a-362d-d821-698a-91850d43724a',
            x1: 0,
            x2: 0,
            y1: -54.470589529609406,
            y2: 54.470589529609406,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '0b176f33-241a-6c71-85f7-32ab2728e151',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
        ],
      };

      const estimateLineItem = <any>{
        itemDescription: 'not needed',
        drawingId: 'drawingId',
        drawingName: 'monalisa',
        manufacturer: 'the best in town',
        material: 'leather',
        sizeString: 'xl',
        wbsMetadata: {},
        workBreakdown1: 'workbreakdown1',
        workBreakdown2: 'workbreakdown2',
        workBreakdown3: 'workbreakdown3',
        workBreakdown4: 'workbreakdown4',
      };

      let bends = null;
      automaticFittingsSolverService
        .generateAutomaticFittings(annotationGroup, estimateLineItem)
        .subscribe((af) => (bends = af));

      expect(bends.length).toEqual(2);
    });

    it('should return the correct number of bends when there are involved uncounted lines into the annotation group', () => {
      const annotationGroup = <any>{
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'start',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: -74.54971704749374,
            x2: 74.54971704749374,
            y1: 0,
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: -49.79586346126092,
            x2: 49.79586346126092,
            y1: 49.79586346126092,
            y2: -49.79586346126092,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            id: '719faf3a-362d-d821-698a-91850d43724a',
            x1: 0,
            x2: 0,
            y1: -54.470589529609406,
            y2: 54.470589529609406,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '0b176f33-241a-6c71-85f7-32ab2728e151',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
        ],
      };

      const estimateLineItem = <any>{
        itemDescription: 'not needed',
        drawingId: 'drawingId',
        drawingName: 'monalisa',
        manufacturer: 'the best in town',
        material: 'leather',
        sizeString: 'xl',
        wbsMetadata: {},
        workBreakdown1: 'workbreakdown1',
        workBreakdown2: 'workbreakdown2',
        workBreakdown3: 'workbreakdown3',
        workBreakdown4: 'workbreakdown4',
      };

      let bends = null;
      automaticFittingsSolverService
        .generateAutomaticFittings(annotationGroup, estimateLineItem)
        .subscribe((af) => (bends = af));

      expect(bends.length).toEqual(1);
    });

    it('should return the correct number of bends when the annotation group starts with uncounted circles but continues with counted circles', () => {
      const annotationGroup = <any>{
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'start',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
            ],
            counted: false,
          },
          {
            type: 'line',
            counted: true,
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: -74.54971704749374,
            x2: 74.54971704749374,
            y1: 0,
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: -49.79586346126092,
            x2: 49.79586346126092,
            y1: 49.79586346126092,
            y2: -49.79586346126092,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '719faf3a-362d-d821-698a-91850d43724a',
            x1: 0,
            x2: 0,
            y1: -54.470589529609406,
            y2: 54.470589529609406,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '0b176f33-241a-6c71-85f7-32ab2728e151',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
        ],
      };

      const estimateLineItem = <any>{
        itemDescription: 'not needed',
        drawingId: 'drawingId',
        drawingName: 'monalisa',
        manufacturer: 'the best in town',
        material: 'leather',
        sizeString: 'xl',
        wbsMetadata: {},
        workBreakdown1: 'workbreakdown1',
        workBreakdown2: 'workbreakdown2',
        workBreakdown3: 'workbreakdown3',
        workBreakdown4: 'workbreakdown4',
      };

      let bends = null;
      automaticFittingsSolverService
        .generateAutomaticFittings(annotationGroup, estimateLineItem)
        .subscribe((af) => (bends = af));

      expect(bends.length).toEqual(2);
    });

    it('should return the correct number of bends when the user starts with counted circles but finishes with uncounted circles', () => {
      const annotationGroup = <any>{
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'start',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: -74.54971704749374,
            x2: 74.54971704749374,
            y1: 0,
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: -49.79586346126092,
            x2: 49.79586346126092,
            y1: 49.79586346126092,
            y2: -49.79586346126092,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '719faf3a-362d-d821-698a-91850d43724a',
            x1: 0,
            x2: 0,
            y1: -54.470589529609406,
            y2: 54.470589529609406,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '0b176f33-241a-6c71-85f7-32ab2728e151',
                mirrorObjId: null,
              },
            ],
            counted: false,
          },
        ],
      };

      const estimateLineItem = <any>{
        itemDescription: 'not needed',
        drawingId: 'drawingId',
        drawingName: 'monalisa',
        manufacturer: 'the best in town',
        material: 'leather',
        sizeString: 'xl',
        wbsMetadata: {},
        workBreakdown1: 'workbreakdown1',
        workBreakdown2: 'workbreakdown2',
        workBreakdown3: 'workbreakdown3',
        workBreakdown4: 'workbreakdown4',
      };

      let bends = null;
      automaticFittingsSolverService
        .generateAutomaticFittings(annotationGroup, estimateLineItem)
        .subscribe((af) => (bends = af));

      expect(bends.length).toEqual(2);
    });

    it('should return the correct number of bends when the user starts with uncounted circles and finishes with uncounted circles', () => {
      const annotationGroup = <any>{
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'start',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
            ],
            counted: false,
          },
          {
            type: 'line',
            counted: true,
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: -74.54971704749374,
            x2: 74.54971704749374,
            y1: 0,
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: -49.79586346126092,
            x2: 49.79586346126092,
            y1: 49.79586346126092,
            y2: -49.79586346126092,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '719faf3a-362d-d821-698a-91850d43724a',
            x1: 0,
            x2: 0,
            y1: -54.470589529609406,
            y2: 54.470589529609406,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '0b176f33-241a-6c71-85f7-32ab2728e151',
                mirrorObjId: null,
              },
            ],
            counted: false,
          },
        ],
      };

      const estimateLineItem = <any>{
        itemDescription: 'not needed',
        drawingId: 'drawingId',
        drawingName: 'monalisa',
        manufacturer: 'the best in town',
        material: 'leather',
        sizeString: 'xl',
        wbsMetadata: {},
        workBreakdown1: 'workbreakdown1',
        workBreakdown2: 'workbreakdown2',
        workBreakdown3: 'workbreakdown3',
        workBreakdown4: 'workbreakdown4',
      };

      let bends = null;
      automaticFittingsSolverService
        .generateAutomaticFittings(annotationGroup, estimateLineItem)
        .subscribe((af) => (bends = af));

      expect(bends.length).toEqual(2);
    });

    it('should return 0 bends when there are just uncounted circles into the annotation group', () => {
      const annotationGroup = <any>{
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'start',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
            ],
            counted: false,
          },
          {
            type: 'line',
            counted: true,
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: -74.54971704749374,
            x2: 74.54971704749374,
            y1: 0,
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
            ],
            counted: false,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: -49.79586346126092,
            x2: 49.79586346126092,
            y1: 49.79586346126092,
            y2: -49.79586346126092,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
            ],
            counted: false,
          },
          {
            type: 'line',
            counted: true,
            id: '719faf3a-362d-d821-698a-91850d43724a',
            x1: 0,
            x2: 0,
            y1: -54.470589529609406,
            y2: 54.470589529609406,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '0b176f33-241a-6c71-85f7-32ab2728e151',
                mirrorObjId: null,
              },
            ],
            counted: false,
          },
        ],
      };

      const estimateLineItem = <any>{
        itemDescription: 'not needed',
        drawingId: 'drawingId',
        drawingName: 'monalisa',
        manufacturer: 'the best in town',
        material: 'leather',
        sizeString: 'xl',
        wbsMetadata: {},
        workBreakdown1: 'workbreakdown1',
        workBreakdown2: 'workbreakdown2',
        workBreakdown3: 'workbreakdown3',
        workBreakdown4: 'workbreakdown4',
      };

      annotationGroup.annotations.forEach((annotation) => {
        if (annotation.type === 'circle') {
          annotation.counted = false;
        }
      });

      let bends = null;
      automaticFittingsSolverService
        .generateAutomaticFittings(annotationGroup, estimateLineItem)
        .subscribe((af) => (bends = af));

      expect(bends.length).toEqual(0);
    });

    it('should return the correct number of bends when there are uncounted circles inside the annotation group', () => {
      const annotationGroup = <any>{
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'start',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: -74.54971704749374,
            x2: 74.54971704749374,
            y1: 0,
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
            ],
            counted: false,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: -49.79586346126092,
            x2: 49.79586346126092,
            y1: 49.79586346126092,
            y2: -49.79586346126092,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '719faf3a-362d-d821-698a-91850d43724a',
            x1: 0,
            x2: 0,
            y1: -54.470589529609406,
            y2: 54.470589529609406,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '0b176f33-241a-6c71-85f7-32ab2728e151',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
        ],
      };

      const estimateLineItem = <any>{
        itemDescription: 'not needed',
        drawingId: 'drawingId',
        drawingName: 'monalisa',
        manufacturer: 'the best in town',
        material: 'leather',
        sizeString: 'xl',
        wbsMetadata: {},
        workBreakdown1: 'workbreakdown1',
        workBreakdown2: 'workbreakdown2',
        workBreakdown3: 'workbreakdown3',
        workBreakdown4: 'workbreakdown4',
      };

      let bends = null;
      automaticFittingsSolverService
        .generateAutomaticFittings(annotationGroup, estimateLineItem)
        .subscribe((af) => (bends = af));

      expect(bends.length).toEqual(1);
    });

    it('should return the correct number of bends when there involved uncounted circles and uncounted lines on the annotation group', () => {
      const annotationGroup = <any>{
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'start',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: -74.54971704749374,
            x2: 74.54971704749374,
            y1: 0,
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
            ],
            counted: false,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: -49.79586346126092,
            x2: 49.79586346126092,
            y1: 49.79586346126092,
            y2: -49.79586346126092,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '719faf3a-362d-d821-698a-91850d43724a',
            x1: 0,
            x2: 0,
            y1: -54.470589529609406,
            y2: 54.470589529609406,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '0b176f33-241a-6c71-85f7-32ab2728e151',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
        ],
      };

      const estimateLineItem = <any>{
        itemDescription: 'not needed',
        drawingId: 'drawingId',
        drawingName: 'monalisa',
        manufacturer: 'the best in town',
        material: 'leather',
        sizeString: 'xl',
        wbsMetadata: {},
        workBreakdown1: 'workbreakdown1',
        workBreakdown2: 'workbreakdown2',
        workBreakdown3: 'workbreakdown3',
        workBreakdown4: 'workbreakdown4',
      };

      let bends = null;
      automaticFittingsSolverService
        .generateAutomaticFittings(annotationGroup, estimateLineItem)
        .subscribe((af) => (bends = af));

      expect(bends.length).toEqual(1);
    });
  });

  describe('bend properties assignment logic', () => {
    it('should assign to the bend solution the correct annotation group identifier', () => {
      const annotationGroup = <any>{
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'start',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: -74.54971704749374,
            x2: 74.54971704749374,
            y1: 0,
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: -49.79586346126092,
            x2: 49.79586346126092,
            y1: 49.79586346126092,
            y2: -49.79586346126092,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
        ],
      };

      const estimateLineItem = <any>{
        itemDescription: 'not needed',
        drawingId: 'drawingId',
        drawingName: 'monalisa',
        manufacturer: 'the best in town',
        material: 'leather',
        sizeString: 'xl',
        wbsMetadata: {},
        workBreakdown1: 'workbreakdown1',
        workBreakdown2: 'workbreakdown2',
        workBreakdown3: 'workbreakdown3',
        workBreakdown4: 'workbreakdown4',
      };

      let bends = null;
      automaticFittingsSolverService
        .generateAutomaticFittings(annotationGroup, estimateLineItem)
        .subscribe((af) => (bends = af));

      expect(bends[0].annotationGroupId).toEqual(annotationGroup.id);
    });

    it('should assign the associated annotation id of corresponding cicle annotation for each bend solution', () => {
      const firstCicleAnnotationToBeSolvedIdentifier = "identifer1";
      const secondCicleAnnotationToBeSolvedIdentifier = "identifer2";

      const annotationGroup = <any>{
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'start',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: -74.54971704749374,
            x2: 74.54971704749374,
            y1: 0,
            y2: 0,
          },
          {
            type: 'circle',
            id: firstCicleAnnotationToBeSolvedIdentifier,
            connectionIds: [
              {
                attach: 'end',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: -49.79586346126092,
            x2: 49.79586346126092,
            y1: 49.79586346126092,
            y2: -49.79586346126092,
          },
          {
            type: 'circle',
            id: secondCicleAnnotationToBeSolvedIdentifier,
            connectionIds: [
              {
                attach: 'end',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '719faf3a-362d-d821-698a-91850d43724a',
            x1: 0,
            x2: 0,
            y1: -54.470589529609406,
            y2: 54.470589529609406,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '0b176f33-241a-6c71-85f7-32ab2728e151',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
        ],
      };

      const estimateLineItem = <any>{
        itemDescription: 'not needed',
        drawingId: 'drawingId',
        drawingName: 'monalisa',
        manufacturer: 'the best in town',
        material: 'leather',
        sizeString: 'xl',
        wbsMetadata: {},
        workBreakdown1: 'workbreakdown1',
        workBreakdown2: 'workbreakdown2',
        workBreakdown3: 'workbreakdown3',
        workBreakdown4: 'workbreakdown4',
      };

      let bends = null;
      automaticFittingsSolverService
        .generateAutomaticFittings(annotationGroup, estimateLineItem)
        .subscribe((af) => (bends = af));

      expect(bends[0].annotationId).toEqual(firstCicleAnnotationToBeSolvedIdentifier);
      expect(bends[1].annotationId).toEqual(secondCicleAnnotationToBeSolvedIdentifier);
    });

    it('should assign the correct information from the main estimate line item object to the bend solution', () => {
      const annotationGroup = <any>{
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'start',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: -74.54971704749374,
            x2: 74.54971704749374,
            y1: 0,
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: -49.79586346126092,
            x2: 49.79586346126092,
            y1: 49.79586346126092,
            y2: -49.79586346126092,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
        ],
      };

      const estimateLineItem = <any>{
        itemDescription: 'not needed',
        drawingId: 'drawingId',
        drawingName: 'monalisa',
        manufacturer: 'the best in town',
        material: 'leather',
        sizeString: 'xl',
        wbsMetadata: {},
        workBreakdown1: 'workbreakdown1',
        workBreakdown2: 'workbreakdown2',
        workBreakdown3: 'workbreakdown3',
        workBreakdown4: 'workbreakdown4',
      };

      let bends = null;
      automaticFittingsSolverService
        .generateAutomaticFittings(annotationGroup, estimateLineItem)
        .subscribe((af) => (bends = af));

      expect(bends[0].drawingId).toEqual(estimateLineItem.drawingId);
      expect(bends[0].drawingName).toEqual(estimateLineItem.drawingName);
      expect(bends[0].estimateId).toEqual(estimateLineItem.estimateId);
      expect(bends[0].wbsMetadata).toEqual(estimateLineItem.wbsMetadata);
      expect(bends[0].workBreakdown1).toEqual(estimateLineItem.workBreakdown1);
      expect(bends[0].workBreakdown2).toEqual(estimateLineItem.workBreakdown2);
      expect(bends[0].workBreakdown3).toEqual(estimateLineItem.workBreakdown3);
      expect(bends[0].workBreakdown4).toEqual(estimateLineItem.workBreakdown4);
    });

    it('should assign the correct defaults to the bend solution', () => {
      const annotationGroup = <any>{
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'start',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: -74.54971704749374,
            x2: 74.54971704749374,
            y1: 0,
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: -49.79586346126092,
            x2: 49.79586346126092,
            y1: 49.79586346126092,
            y2: -49.79586346126092,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
        ],
      };

      const estimateLineItem = <any>{
        itemDescription: 'not needed',
        drawingId: 'drawingId',
        drawingName: 'monalisa',
        manufacturer: 'the best in town',
        material: 'leather',
        sizeString: 'xl',
        wbsMetadata: {},
        workBreakdown1: 'workbreakdown1',
        workBreakdown2: 'workbreakdown2',
        workBreakdown3: 'workbreakdown3',
        workBreakdown4: 'workbreakdown4',
      };

      let bends = null;
      automaticFittingsSolverService
        .generateAutomaticFittings(annotationGroup, estimateLineItem)
        .subscribe((af) => (bends = af));

      expect(bends[0].id).not.toBeNull();
      expect(bends[0].itemId).toBeNull();
      expect(bends[0].catalog).toEqual(Catalog.Custom);
      expect(bends[0].discountMultiplier).toEqual(1);
      expect(bends[0].isAssembly).toEqual(false);
      expect(bends[0].isAutomaticFitting).toEqual(true);
      expect(bends[0].itemType).toEqual('');
      expect(bends[0].labor).toEqual(0);
      expect(bends[0].laborTotal).toEqual(0);
      expect(bends[0].manufacturer).toEqual('');
      expect(bends[0].material).toEqual('');
      expect(bends[0].measureType).toEqual(ItemMeasureType.Count);
      expect(bends[0].netPrice).toEqual(0);
      expect(bends[0].origin).toEqual(Origin.Automatic);
      expect(bends[0].priceLaborUnit).toEqual(1);
      expect(bends[0].priceLaborUnitDisplayValue).toEqual('1');
      expect(bends[0].priceTotal).toEqual(0);
      expect(bends[0].quantity).toEqual(1);
      expect(bends[0].sizeString).toEqual(null);
      expect(bends[0].sizes).toEqual([]);
      expect(bends[0].unitPrice).toEqual(0);
    });

    it('should compute the correct bend item description (which includes bends angle) for each solution provided when size string of the base estimate line item is available', () => {
      const annotationGroup = <any>{
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'start',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: -74.54971704749374,
            x2: 74.54971704749374,
            y1: 0,
            y2: 0,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: -49.79586346126092,
            x2: 49.79586346126092,
            y1: 49.79586346126092,
            y2: -49.79586346126092,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
          {
            type: 'line',
            counted: true,
            id: '719faf3a-362d-d821-698a-91850d43724a',
            x1: 0,
            x2: 0,
            y1: -54.470589529609406,
            y2: 54.470589529609406,
          },
          {
            type: 'circle',
            connectionIds: [
              {
                attach: 'end',
                lineId: '719faf3a-362d-d821-698a-91850d43724a',
                mirrorObjId: null,
              },
              {
                attach: 'start',
                lineId: '0b176f33-241a-6c71-85f7-32ab2728e151',
                mirrorObjId: null,
              },
            ],
            counted: true,
          },
        ],
      };

      const estimateLineItem = <any>{
        itemDescription: 'not needed',
        drawingId: 'drawingId',
        drawingName: 'monalisa',
        manufacturer: 'the best in town',
        material: 'leather',
        sizeString: 'xl',
        wbsMetadata: {},
        workBreakdown1: 'workbreakdown1',
        workBreakdown2: 'workbreakdown2',
        workBreakdown3: 'workbreakdown3',
        workBreakdown4: 'workbreakdown4',
      };

      const bendKey = 'graphicalTakeoff.automaticFittings.bend';
      const degreeKey = 'graphicalTakeoff.automaticFittings.degree';

      let bends = null;
      automaticFittingsSolverService
        .generateAutomaticFittings(annotationGroup, estimateLineItem)
        .subscribe((af) => (bends = af));

      expect(bends[0].itemDescription).toEqual(
        `${bendKey} 45 ${degreeKey} | ${estimateLineItem.itemDescription} | ${estimateLineItem.sizeString}`
      );
      expect(bends[1].itemDescription).toEqual(
        `${bendKey} 90 ${degreeKey} | ${estimateLineItem.itemDescription} | ${estimateLineItem.sizeString}`
      );
    });

    [null, undefined].forEach((sizeString) => {
      it('should compute the correct bend item description (which includes bends angle) for each solution provided when size string of the base estimate line item is not available', () => {
        const annotationGroup = <any>{
          id: '33131b45-eba7-a4ff-b407-342ecdbca940',
          annotations: [
            {
              type: 'circle',
              connectionIds: [
                {
                  attach: 'start',
                  lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                  mirrorObjId: null,
                },
              ],
              counted: true,
            },
            {
              type: 'line',
              counted: true,
              id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
              x1: -74.54971704749374,
              x2: 74.54971704749374,
              y1: 0,
              y2: 0,
            },
            {
              type: 'circle',
              connectionIds: [
                {
                  attach: 'end',
                  lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
                  mirrorObjId: null,
                },
                {
                  attach: 'start',
                  lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                  mirrorObjId: null,
                },
              ],
              counted: true,
            },
            {
              type: 'line',
              counted: true,
              id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
              x1: -49.79586346126092,
              x2: 49.79586346126092,
              y1: 49.79586346126092,
              y2: -49.79586346126092,
            },
            {
              type: 'circle',
              connectionIds: [
                {
                  attach: 'end',
                  lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
                  mirrorObjId: null,
                },
                {
                  attach: 'start',
                  lineId: '719faf3a-362d-d821-698a-91850d43724a',
                  mirrorObjId: null,
                },
              ],
              counted: true,
            },
            {
              type: 'line',
              counted: true,
              id: '719faf3a-362d-d821-698a-91850d43724a',
              x1: 0,
              x2: 0,
              y1: -54.470589529609406,
              y2: 54.470589529609406,
            },
            {
              type: 'circle',
              connectionIds: [
                {
                  attach: 'end',
                  lineId: '719faf3a-362d-d821-698a-91850d43724a',
                  mirrorObjId: null,
                },
                {
                  attach: 'start',
                  lineId: '0b176f33-241a-6c71-85f7-32ab2728e151',
                  mirrorObjId: null,
                },
              ],
              counted: true,
            },
          ],
        };

        const estimateLineItem = <any>{
          itemDescription: 'not needed',
          drawingId: 'drawingId',
          drawingName: 'monalisa',
          manufacturer: 'the best in town',
          material: 'leather',
          sizeString: sizeString,
          wbsMetadata: {},
          workBreakdown1: 'workbreakdown1',
          workBreakdown2: 'workbreakdown2',
          workBreakdown3: 'workbreakdown3',
          workBreakdown4: 'workbreakdown4',
        };

        const bendKey = 'graphicalTakeoff.automaticFittings.bend';
        const degreeKey = 'graphicalTakeoff.automaticFittings.degree';

        let bends = null;
        automaticFittingsSolverService
          .generateAutomaticFittings(annotationGroup, estimateLineItem)
          .subscribe((af) => (bends = af));

        expect(bends[0].itemDescription).toEqual(`${bendKey} 45 ${degreeKey} | ${estimateLineItem.itemDescription}`);
        expect(bends[1].itemDescription).toEqual(`${bendKey} 90 ${degreeKey} | ${estimateLineItem.itemDescription}`);
      });
    });
  });

});
