import { LinePrimitiveBuilder } from "./LinePrimitiveBuilder";
import { Trimble } from "../../TrimBim_generated";
import { GeometryBuilder, Geometry, ObjectGeometryContainer } from "./GeometryBuilder";

import Fbs = Trimble.Technology.TrimBim.Fbs;
import { HitPoint } from "../HitPoint";
import { ObjectType, IText } from "../../Model/ModelBuilderTypes";
import { TrimbimGeometryType } from "../../interfaces";
import { Frustum, Ray, Vector3 } from "../ThreeMath";
import { intersectLine } from "../Pickers";

export class GridGeometryBuilder extends GeometryBuilder {
    gridLabels: IText[][] = [];
    intersections: Vector3[][] = [];

    public readonly geometryType = TrimbimGeometryType.GridLineContainer;
    public readonly producedType = ObjectType.GRID;

    constructor(geometry: Trimble.Technology.TrimBim.Fbs.ModelGeometry) {
        super(geometry);
        this.prepareModelTypes();
    }

    getGeometryContainer(geometryIndex: number, buildIfEmpty: boolean = true): ObjectGeometryContainer {
        const geometry = this.buffers[geometryIndex];

        if (geometry && !geometry.vertices && buildIfEmpty) {
            const grid = this.geometry.gridLineContainers(geometryIndex);
            this.buffers[geometryIndex] = this.build(grid, geometry);
            this.intersections[geometryIndex] = this.buildIntersections(geometry.vertices, grid.gridLineSegmentsLength());
        }
        geometry.gridLabels = this.gridLabels[geometryIndex];

        return { geometry: geometry, producedType: this.producedType };
    }

    public prepareModelTypes(): void {
        for (let i = 0, l = this.geometry.gridLineContainersLength(); i < l; i++) {
            const grid = this.geometry.gridLineContainers(i);
            this.buffers.push(this.calculateBufferSizes(grid));
            this.gridLabels.push(this.buildText(grid));
        }
    }

    build(grid: Fbs.GridLineContainer, buffer: Geometry): Geometry {
        buffer.vertices = new Float32Array(buffer.verticesLength);
        buffer.normals = new Int16Array(buffer.normalsLength);

        for (let i = 0, l = grid.gridLineSegmentsLength(); i < l; i++) {
            const segment = grid.gridLineSegments(i);
            const line = segment.lineSegment();
            LinePrimitiveBuilder.buildLine(line, buffer);
        }

        return buffer;
    }

    private buildIntersections = (() => {
        const starts: Vector3[] = [];
        const ends: Vector3[] = [];
        const intersections: Vector3[] = [];
        const EPSILON = 0.0001;
        const start = new Vector3();
        const end = new Vector3();
        const v = new Vector3();
        const dir = new Vector3();
        const ray = new Ray();
        const point = new Vector3();
        const startToPoint = new Vector3();
        const endToPoint = new Vector3();

        return (vertices: Float32Array, length: number): Vector3[] => {
            starts.length = 0;
            ends.length = 0;
            intersections.length = 0;
            for (let i=0; i<length; ++i) {
                start.set(vertices[i*6], vertices[i*6+1], vertices[i*6+2]);
                end.set(vertices[i*6+3], vertices[i*6+4], vertices[i*6+5]);
                v.copy(end).sub(start);
                dir.copy(v).normalize();
                ray.set(start, dir);
                for (let j=0; j<starts.length; ++j) {
                    const dist = ray.distanceSqToSegment(starts[j], ends[j], null, point);
                    if (dist < EPSILON) {
                        startToPoint.copy(point).sub(start);
                        endToPoint.copy(point).sub(end);
                        if (v.dot(startToPoint) >= -EPSILON && v.dot(endToPoint) <= EPSILON)
                            intersections.push(point.clone());
                    }
                }
                starts.push(start.clone());
                ends.push(end.clone());
            }
            return intersections.slice();
        };
    })();

    private buildText(grid: Fbs.GridLineContainer): IText[] {
        const texts: IText[] = [];

        for (let i = 0, l = grid.gridLineSegmentsLength(); i < l; i++) {
            const segment = grid.gridLineSegments(i);
            const line = segment.lineSegment();

            texts.push({
                position: new Float64Array([
                    line.start().x(),
                    line.start().y(),
                    line.start().z(),
                    line.end().x(),
                    line.end().y(),
                    line.end().z()
                ]),
                text: segment.axisTag()
            });
        }

        return texts;
    }

    calculateBufferSizes(
        grid: Fbs.GridLineContainer
    ): Geometry {
        const length = grid.gridLineSegmentsLength() * 6;

        return {
            indicesLength: 0,
            verticesLength: length,
            normalsLength: 0,
            uvsLength: 0,
            pointSizesLength: 0,
            indexPointer: 0,
            vertexPointer: 0
        };
    }

    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] {
        return this.pickEdge(geometryIndex, ray, frustum);
    }

    pickSurface(geometryIndex: number, ray: Ray): HitPoint[] {
        return undefined;
    }

    pickEdge = (() => {
        const glc = new Fbs.GridLineContainer();
        const start = new Vector3();
        const end = new Vector3();
        const hits = <HitPoint[]>[];

        return (geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] => {
            hits.length = 0;
            this.geometry.gridLineContainers(geometryIndex, glc);
            const vs = this.getGeometryContainer(geometryIndex).geometry.vertices;
            for (let i=0, l=glc.gridLineSegmentsLength(); i<l; ++i) {
                start.set(vs[i*6], vs[i*6+1], vs[i*6+2]);
                end.set(vs[i*6+3], vs[i*6+4], vs[i*6+5]);
                intersectLine(hits, start, end, ray, Infinity);
            }
            return hits.filter(h => frustum.containsPoint(h.point));
        };
    })();

    pickPoint(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] {
        return this.intersections[geometryIndex]
            .filter(p => frustum.containsPoint(p))
            .map(p => ({ point: p.clone() }) as HitPoint);
    }
}
