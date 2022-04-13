import {GeometryData, GeometryDataPrototype} from "./GeometryBuilder";
import {LinePrimitiveBuilder} from "./LinePrimitiveBuilder";
import {HitPoint} from "../HitPoint";
import {Frustum, Ray, Vector3} from "three";
import {ObjectType} from "../../Model/ModelBuilderTypes";
import {TrimbimGeometryType} from "../../common";
import {
    forEachArc,
    forEachSegment,
    get2DArcSectionsCount,
    get3DArcSectionsCount,
    LineSegmentPickCallback,
    pickOnArc,
    pickOnSegment
} from "../pick-utils";
import {GeometryType} from "@technology/webgl-viewer/dist/esnext/common";
import {LineGeometryBuilder} from "./LineGeometryBuilder";
import {GraphicsContainer} from "../../TrimBim_generated";

export class GraphicsGeometryBuilder extends LineGeometryBuilder {
    override readonly geometryType = TrimbimGeometryType.GraphicsContainer;
    override readonly snapGeometryType = GeometryType.LINE;

    getGeometries(geometryIndex: number, buildIfEmpty: boolean = true): GeometryData {
        const geometry = this.getCachedGeometryData(geometryIndex);
        if (!geometry.positions && buildIfEmpty) {
            const line = this.geometry.graphicsContainers(geometryIndex);
            this.build(line, geometry);
            this.calculateMemSizeAndCache(geometryIndex, geometry);
        }
        return geometry;
    }

    createGeometryPrototypes(): void {
        this.initGeometryCache(this.geometry.graphicsContainersLength());
        const line = new GraphicsContainer();
        for (let i = 0, l = this.geometry.graphicsContainersLength(); i < l; i++) {
            this.geometry.graphicsContainers(i, line);
            this.setGeometryPrototype(i, this.createGeometryPrototype(line));
        }
    }

    createGeometryPrototype(lines: GraphicsContainer): GeometryDataPrototype {
        const lineSegmentsLength = lines.lineSegmentsLength();
        const arcsLength = lines.arcsLength();
        const totalLength = lineSegmentsLength * 6 + (LinePrimitiveBuilder.getTotalArcSectionsCount(lines) - 2 * arcsLength) * 6 + 6 * arcsLength;

        return {
            objectType: ObjectType.LINE,
            positionsLength: totalLength
        };
    }

    build(
        lines: GraphicsContainer,
        buffer: GeometryData
    ): void {
        buffer.positions = new Float32Array(buffer.positionsLength);
        const positionPointer = LinePrimitiveBuilder.buildSegments(lines, buffer, 0);
        LinePrimitiveBuilder.buildArcs(lines, buffer, positionPointer);
    }

    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] {
        return this.pickLine(geometryIndex, ray, frustum, true);
    }

    pickFace(geometryIndex: number, ray: Ray): HitPoint[] {
        return;
    }

    pickLineWithCallback = (() => {
        const graphics = new GraphicsContainer();

        return (geometryIndex: number, ray: Ray, callback: LineSegmentPickCallback): void => {
            this.geometry.graphicsContainers(geometryIndex, graphics);
            pickOnSegment(graphics, ray, callback);
            pickOnArc(graphics, ray, get2DArcSectionsCount, callback);
        };
    })();

    pickPoint = (() => {
        const hits: HitPoint[] = [];
        const graphics = new GraphicsContainer();

        return (geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] => {
            hits.length = 0;
            this.geometry.graphicsContainers(geometryIndex, graphics);

            forEachSegment(graphics, (start: Vector3, end: Vector3) => {
                if (frustum.containsPoint(start))
                    hits.push({ point: start.clone() } as HitPoint);
                if (frustum.containsPoint(end))
                    hits.push({ point: end.clone() } as HitPoint);
            });

            forEachArc(graphics, (arcStart: Vector3, arcMids: Vector3[], arcEnd: Vector3) => {
                if (frustum.containsPoint(arcStart))
                    hits.push({ point: arcStart.clone() } as HitPoint);
                if (frustum.containsPoint(arcEnd))
                    hits.push({ point: arcEnd.clone() } as HitPoint);
            }, get3DArcSectionsCount);

            return hits;
        };
    })();
}
