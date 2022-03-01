import { fakeAsync, TestBed } from "@angular/core/testing";
import { StateService } from "../application-services/state.service";
import { BehaviorSubject } from "rxjs";
import { fabric } from "fabric";
import FabricCanvasMock from "../../../test/mocks/fabric-canvas-mock.spec";
import AnnotationOutlineBuilder from "./annotation-outline.builder";

describe('AnnotationOutlineBuilder', (() => {
    let annotationOutlineBuilder: AnnotationOutlineBuilder;
    let spies;
    let stateServiceStub: StateService;

    beforeEach(() => {
        stateServiceStub = <any>{
            canvasSettings$: new BehaviorSubject({ showOutline: true })
        };

        spies = {
            AnnotationOutline: {
                initialize: jasmine.createSpy('AnnotationOutline.initialize'),
            },
        };

        fabric.AnnotationOutline ||= function () { this.initialize = spies.AnnotationOutline.initialize; } as any;

        annotationOutlineBuilder = TestBed.configureTestingModule({
            providers: [
                { provide: StateService, useFactory: () => stateServiceStub },
            ],
        }).inject(AnnotationOutlineBuilder);
    });

    describe('build', () => {

        it('should build', fakeAsync(() => {
            const objects = <any>[
                {
                    x: 0,
                    y: 0,
                    width: 10,
                },
                {
                    x: 0,
                    y: 100,
                    width: 10,
                },
                {
                    x: 100,
                    y: 100,
                    width: 10,
                },
            ];
            const canvas = FabricCanvasMock.getCanvas();
            const outline = annotationOutlineBuilder.build(objects, canvas);

            expect(outline.initialize).toHaveBeenCalled();
            const points = (outline.initialize as jasmine.Spy).calls.mostRecent().args[0];
            assertPoints(points, [
                [10, -10],
                [10, 90],
                [110, 90],
                [110, 110],
                [-10, 110],
                [-10, -10],
            ]);
        }));

        it('should not build when there is no points', fakeAsync(() => {
            const objects = null;
            const canvas = FabricCanvasMock.getCanvas();
            const result = annotationOutlineBuilder.build(objects, canvas);

            expect(result).toBeNull();
        }));
    });
}));

function assertPoints(expected, actual) {
    expect(Array.isArray(expected)).toBe(true);
    expect(expected.length).toBe(actual.length);
    expected.forEach((expectedPoint, i) => {
        const actualPoint = actual[i];
        expect(expectedPoint.x).toBeCloseTo(actualPoint[0]);
        expect(expectedPoint.y).toBeCloseTo(actualPoint[1]);
    });
}