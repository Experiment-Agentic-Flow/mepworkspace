import { fabric } from 'fabric';
import { AnnotationObjectInfo } from '@hcworkspace/shared/annotations/util';
import { Injectable } from '@angular/core';
import ActiveCanvas from '../+state/active-canvas';
import AnnotationOutlineBuilder from './annotation-outline.builder';

@Injectable({
    providedIn: 'root',
})
export default class AnnotationOutlineManager {
    outlines = [];

    constructor(private annotationObjectInfo: AnnotationObjectInfo, private annotationOutlineBuilder: AnnotationOutlineBuilder) { }

    clear() {
        this.outlines.forEach(outline => {
            const canvas = outline.canvas;
            if (canvas) {
                canvas.remove(outline);
                canvas.requestRenderAll();
            }
        });
        this.outlines.length = 0;
    }

    create(objectArrays) {
        this.clear();

        if (!Array.isArray(objectArrays)) {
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

    private coordsFromObject(obj: fabric.Object) {
        const coords = this.annotationObjectInfo.getAbsoluteCoords(obj);
        return { x: coords.left, y: coords.top };
    }
}