import { TestBed, inject } from '@angular/core/testing';
import { AutomaticFittingsSolverService } from './automatic-fittings-solver.service';

fdescribe('Service: AutomaticFittingsSolver', () => {
  let annotationGroup: any;
  let estimateLineItem: any;

  let automaticFittingsSolverService: AutomaticFittingsSolverService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AutomaticFittingsSolverService],
    });
    automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);

    // below you can see the form of the annotation group
    // where the lines represents line type annotations,
    // the dots between lines represents counted circle annotations,
    // empty spaces between lines represents uncounted circle annotations
    //       .
    //  .__./|.

    annotationGroup = <any>{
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

    estimateLineItem = <any>{
      itemDescription: 'not needed',
      manufacturer: 'the best in town',
      material: 'leather',
      sizeString: 'xl',
      wbsMetadata: {},
      workBreakdown1: null,
      workBreakdown2: null,
      workBreakdown3: null,
      workBreakdown4: null,
    };
  });

  it('should be created', inject([AutomaticFittingsSolverService], (service: AutomaticFittingsSolverService) => {
    expect(service).toBeTruthy();
  }));

  it('should return the correct number of bends when there are just counted circles into the annotation group', () => {
    let bends = null;
    automaticFittingsSolverService
      .generateAutomaticFittings(annotationGroup, estimateLineItem)
      .subscribe((af) => (bends = af));

    expect(bends.length).toEqual(2);
  });

  it('should return the correct number of bends when the annotation group starts with uncounted circles but continues with counted circles', () => {
    //        .                     .
    //  .___./|.     ---->     ___./|.

    annotationGroup.annotations[0].counted = false;

    let bends = null;
    automaticFittingsSolverService
      .generateAutomaticFittings(annotationGroup, estimateLineItem)
      .subscribe((af) => (bends = af));

    expect(bends.length).toEqual(2);
  });

  it('should return the correct number of bends when the user starts with counted circles but finishes with uncounted circles', () => {
    //        .                       .
    //  .___./|.     ---->      .___./|

    annotationGroup.annotations[6].counted = false;

    let bends = null;
    automaticFittingsSolverService
      .generateAutomaticFittings(annotationGroup, estimateLineItem)
      .subscribe((af) => (bends = af));

    expect(bends.length).toEqual(2);
  });

  it('should return the correct number of bends when the user starts with uncounted circles and finishes with uncounted circles', () => {
    //        .                      .
    //  .___./|.     ---->      ___./|

    annotationGroup.annotations[0].counted = false;
    annotationGroup.annotations[6].counted = false;

    let bends = null;
    automaticFittingsSolverService
      .generateAutomaticFittings(annotationGroup, estimateLineItem)
      .subscribe((af) => (bends = af));

    expect(bends.length).toEqual(2);
  });

  it('should return 0 bends when there are just uncounted circles into the annotation group', () => {
    //        .
    //  .___./|.     ---->      ___/|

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
    //        .                      .
    //  .___./|.     ---->      .___/|.

    annotationGroup.annotations[2].counted = false;

    let bends = null;
    automaticFittingsSolverService
      .generateAutomaticFittings(annotationGroup, estimateLineItem)
      .subscribe((af) => (bends = af));

    expect(bends.length).toEqual(1);
  });

  it('should compute the correct bend item description (which includes bends angle) for each solution provided', () => {
    let bends = null;
    automaticFittingsSolverService
      .generateAutomaticFittings(annotationGroup, estimateLineItem)
      .subscribe((af) => (bends = af));

    expect(bends[0].itemDescription).toEqual(
      `Bend 45 degree ${estimateLineItem.itemDescription} ${estimateLineItem.sizeString}`
    );
    expect(bends[1].itemDescription).toEqual(
      `Bend 135 degree ${estimateLineItem.itemDescription} ${estimateLineItem.sizeString}`
    );
  });
});
