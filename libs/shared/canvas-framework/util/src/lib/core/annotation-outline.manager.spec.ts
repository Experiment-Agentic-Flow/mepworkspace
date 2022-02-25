import { TestBed } from "@angular/core/testing";
import { AnnotationObjectInfo } from "@hcworkspace/shared/annotations/util";
import { MockService } from "ng-mocks";
import { StateService } from "../application-services/state.service";
import ActiveCanvas from "../+state/active-canvas";
import FabricCanvasMock from "../../../test/mocks/fabric-canvas-mock.spec";
import AnnotationOutlineBuilder from "./annotation-outline.builder";
import AnnotationOutlineManager from "./annotation-outline.manager";
import { BehaviorSubject, of, Subject } from "rxjs";
import AnnotationsHelper from "../../../test/annotations/annotations-helper.spec";

describe('AnnotationOutlineManager', () => {
    let annotationOutlineManager: AnnotationOutlineManager;
    let annotationObjectInfoStub: AnnotationObjectInfo;
    let annotationOutlineBuilderStub: AnnotationOutlineBuilder;
    let stateServiceStub: StateService;
    let spyResults;

    beforeEach(() => {

        spyResults = {
            annotationObjectInfo: {
                getAbsoluteCoords: { left: 10, top: 20 },
            },
            annotationOutlineBuilder: {
                annotationOutlineObj: <any>{},
                build: {}
            }
        };

        annotationObjectInfoStub = <any>{
            getAbsoluteCoords() { return spyResults.annotationObjectInfo.getAbsoluteCoords }
        }

        annotationOutlineBuilderStub = MockService(AnnotationOutlineBuilder);
        spyOn(annotationOutlineBuilderStub, 'build').and.callFake(() => spyResults.annotationOutlineBuilder.build);

        stateServiceStub = <any>{
            canvasSettings$: new BehaviorSubject({ showOutline: true })
        };

        ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

        annotationOutlineManager = TestBed.configureTestingModule({
            providers: [
                {
                    provide: AnnotationObjectInfo,
                    useFactory: () => annotationObjectInfoStub,
                },
                {
                    provide: AnnotationOutlineBuilder,
                    useValue: annotationOutlineBuilderStub,
                },
                {
                    provide: StateService,
                    useFactory: () => stateServiceStub,
                }
            ],
        }).inject(AnnotationOutlineManager);
    });

    describe('create', () => {
        it('should call clear', () => {
            const clearSpy = spyOn(annotationOutlineManager, 'clear');
            annotationOutlineManager.create(<any>{});
            expect(clearSpy).toHaveBeenCalled();
        })

        it('should not create outline if not given a valid array', () => {
            annotationOutlineManager.create(null);
            expect(annotationOutlineBuilderStub.build).not.toHaveBeenCalled();
        });

        it('should not create outline if user settings showOutline is false', () => {
            const canvas = ActiveCanvas.canvas;
            (stateServiceStub.canvasSettings$ as BehaviorSubject<any>).next({ showOutline: false });

            const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(2, 'gid', { canvas });
            annotationOutlineManager.create([connectedLine]);
            expect(annotationOutlineBuilderStub.build).not.toHaveBeenCalled();
        });

        it('should create outline for circles of connectedLine', function () {
            (stateServiceStub.canvasSettings$ as BehaviorSubject<any>).next({ showOutline: true });
            const canvas = ActiveCanvas.canvas;
            const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(2, 'gid', { canvas });

            connectedLine[0].left = 11;
            connectedLine[0].top = 22;
            connectedLine[0].radius = 3;
            connectedLine[0].strokeWidth = 4;
            connectedLine[2].left = 33;
            connectedLine[2].top = 44;
            connectedLine[2].radius = 5;
            connectedLine[2].strokeWidth = 6;

            annotationOutlineManager.create([connectedLine]);

            const outlinables = [
                {
                    x: 10,
                    y: 20,
                    width: 5,
                },
                {
                    x: 10,
                    y: 20,
                    width: 8,
                },
            ];
            expect(annotationOutlineBuilderStub.build).toHaveBeenCalled();
            const args = (annotationOutlineBuilderStub.build as jasmine.Spy).calls.mostRecent().args;
            expect(Array.isArray(args[0])).toBe(true);
            expect(args[0].length).toBe(2);
            expect(args[0][0]).toEqual(outlinables[0]);
            expect(args[0][1]).toEqual(outlinables[1]);
            expect(args[1]).toBe(canvas);
        });
    });

    describe('clear', () => {
        it('should call clear', () => {
            const canvas = ActiveCanvas.canvas;
            const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(2, 'gid', { canvas });
            spyResults.annotationOutlineBuilder.build = { canvas };

            annotationOutlineManager.create([connectedLine]);
            expect(canvas.remove).not.toHaveBeenCalled();
            expect(canvas.requestRenderAll).not.toHaveBeenCalled();

            annotationOutlineManager.clear();
            expect(canvas.remove).toHaveBeenCalledWith(spyResults.annotationOutlineBuilder.build);
            expect(canvas.requestRenderAll).toHaveBeenCalledWith();

            (canvas.remove as jasmine.Spy).calls.reset();
            (canvas.requestRenderAll as jasmine.Spy).calls.reset();

            annotationOutlineManager.clear();
            expect(canvas.remove).not.toHaveBeenCalled();
            expect(canvas.requestRenderAll).not.toHaveBeenCalled();
        })

    });

    describe('ngOnDestroy', () => {
        it('should close ManageWbsSlider and set isAlive to false', () => {
            const annotationOutlineManager = TestBed.inject(AnnotationOutlineManager);
            const unsubscribeSpy = spyOn(annotationOutlineManager.unsubscribe$, 'next');

            annotationOutlineManager.ngOnDestroy();

            expect(unsubscribeSpy).toHaveBeenCalled();
        });
    });
});