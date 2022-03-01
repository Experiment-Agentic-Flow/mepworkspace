import { fakeAsync, TestBed } from '@angular/core/testing';
import { fabric } from 'fabric';
import { BehaviorSubject } from 'rxjs';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import { StateService } from '../application-services/state.service';
import { FabricExtensionsAnnotationOutline } from './fabric.extensions.annotation-outline';

describe('fabricExtensionsAnnotationOutline', () => {
    let stateServiceStub: StateService;
    let fabricExtensionsAnnotationOutline: FabricExtensionsAnnotationOutline;

    beforeEach(() => {
        stateServiceStub = <any>{
            canvasSettings$: new BehaviorSubject({
                outlineColor: 'rgba(0, 255, 0, 0.5)',
                strokeWidth: 2
            })
        };

        fabricExtensionsAnnotationOutline = TestBed.configureTestingModule({
            providers: [
                { provide: StateService, useFactory: () => stateServiceStub },
            ],
        }).inject(FabricExtensionsAnnotationOutline);

        fabricExtensionsAnnotationOutline.initializeExtension(true);
    });

    describe('initialize', () => {
        it('should define fabric.AnnotationOutline', () => {
            expect(fabric.AnnotationOutline).toBeDefined();
        });

        it('should call initialize with given points', () => {
            const points = <any>[{ x: 0, y: 1 }, { x: 2, y: 3 }, { x: 4, y: 5 }, { x: 6, y: 7 }];

            //const canvas = FabricCanvasMock.getCanvas();
            const outline = new fabric.AnnotationOutline();
            outline.initialize(points)
            expect(outline.points).toEqual(points);
        });

        it('should init with given points', function () {
            const points = <any>[{ x: 0, y: 1 }, { x: 2, y: 3 }, { x: 4, y: 5 }, { x: 6, y: 7 }];
            const outline = new fabric.AnnotationOutline();

            expect(outline).toBeDefined();

            outline.initialize(points);
            assertOutlineOptions(outline);
            expect(outline.points).toEqual(points);
        });

        function assertOutlineOptions(outline) {
            expect(outline.stroke).toBe('rgba(0, 255, 0, 0.5)');
            expect(outline.strokeWidth).toBe(2);
            expect(outline.fill).toBe('');
            expect(outline.strokeDashArray).toEqual([4, 4]);
            expect(outline.selectable).toBe(false);
        }
    });

    describe('render', () => {
        it('should scale strokeWidth with zoom', fakeAsync((done) => {
            const points = [{ x: 0, y: 1 }, { x: 2, y: 3 }, { x: 4, y: 5 }, { x: 6, y: 7 }];
            const outline = new fabric.AnnotationOutline();
            const canvas = FabricCanvasMock.getCanvas();
            canvas.renderOnAddRemove = false;
            canvas.add(outline);
            //spyOn(outline, 'callSuper');

            outline.initialize(points);

            outline.dirty = false;
            spyOn(canvas, 'getCanvasPanZoom')
                .and.callFake(() => (<any>{ zoomValue: 10 }));

            spyOn(outline, 'callSuper')
                .and.callFake(methodName1 => {
                    console.log('MethodName: ', methodName1, ', outline.strokeWidth: ', outline.strokeWidth, ', outline.dirty:', outline.dirty);

                    if (methodName1 !== 'render') {
                        return;
                    }

                    expect(outline.strokeWidth).toBe(6 / 10);
                    expect(outline.dirty).toBe(true);
                    done();
                });

            outline._render(<any>{});
        }));

        it('should not scale strokeWidth with same zoom', fakeAsync((done) => {
            const points = [{ x: 0, y: 1 }, { x: 2, y: 3 }, { x: 4, y: 5 }, { x: 6, y: 7 }];
            const outline = new fabric.AnnotationOutline();
            const canvas = FabricCanvasMock.getCanvas();
            canvas.renderOnAddRemove = false;
            canvas.add(outline);
            //spyOn(outline, 'callSuper');

            outline.initialize(points);

            outline.dirty = false;
            spyOn(canvas, 'getCanvasPanZoom')
                .and.callFake(() => (<any>{ zoomValue: 6 }));

            spyOn(outline, 'callSuper')
                .and.callFake(methodName1 => {
                    console.log('MethodName: ', methodName1, ', outline.strokeWidth: ', outline.strokeWidth, ', outline.dirty:', outline.dirty);

                    if (methodName1 !== 'render') {
                        return;
                    }

                    expect(outline.strokeWidth).toBe(6);
                    expect(outline.dirty).toBe(false);
                    done()
                });
            outline._render(<any>{});
        }));
    });

    describe('ngOnDestroy', () => {
        it('should unsubscribe', () => {
            const unsubscribeSpy = spyOn(fabricExtensionsAnnotationOutline.unsubscribe$, 'next');
            fabricExtensionsAnnotationOutline.ngOnDestroy();
            expect(unsubscribeSpy).toHaveBeenCalled();
        });
    });
});