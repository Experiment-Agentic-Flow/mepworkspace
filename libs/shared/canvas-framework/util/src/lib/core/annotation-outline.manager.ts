import { fabric } from 'fabric';
import { AnnotationObjectInfo } from '@hcworkspace/shared/annotations/util';
import { Injectable, OnDestroy } from '@angular/core';
import AnnotationOutlineBuilder from './annotation-outline.builder';
import { StateService } from '../application-services/state.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Injectable({
    providedIn: 'root',
})
export default class AnnotationOutlineManager implements OnDestroy {
    readonly unsubscribe$ = new Subject();
    private outlines = [];
    private showOutline = false;

    constructor(
        private annotationObjectInfo: AnnotationObjectInfo,
        private annotationOutlineBuilder: AnnotationOutlineBuilder,
        stateService: StateService
    ) {
        stateService.canvasSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((setting) => {
            this.showOutline = setting.showOutline;
        });
    }

    ngOnDestroy(): void {
        this.unsubscribe$.next();
    }

    clear() {
        this.outlines.forEach(outline => {
            const canvas = outline.canvas;
            if (canvas) {
                canvas.remove(outline);
                canvas.requestRenderAll();
            }
        });
        this.outlines = [];
    }

    /**
     * @param {any[][]} objectArrays
     */
    create(objectArrays) {
        this.clear();

        if (!Array.isArray(objectArrays) || !this.showOutline) {
            return;
        }

        objectArrays.forEach(objects => {
            const canvas = objects[0] && objects[0].canvas;
            if (!canvas) {
                return;
            }

            const objectsToOutline = <any>[];
            objects.forEach(obj => {
                if (obj.type === 'circle' && obj.groupType === 'connectedLine') {
                    const outlinable = <any>this.coordsFromObject(obj);
                    outlinable.width = obj.radius + obj.strokeWidth / 2;
                    objectsToOutline.push(outlinable);
                }
            });

            if (objectsToOutline.length < 1) {
                return;
            }

            const outline = this.annotationOutlineBuilder.build(objectsToOutline, canvas);
            if (outline) {
                this.outlines.push(outline);
            }
        });
    }

    /**
     * @param {fabric.Object} obj
     */
    private coordsFromObject(obj: fabric.Object) {
        const coords = this.annotationObjectInfo.getAbsoluteCoords(obj);
        return { x: coords.left, y: coords.top };
    }
}