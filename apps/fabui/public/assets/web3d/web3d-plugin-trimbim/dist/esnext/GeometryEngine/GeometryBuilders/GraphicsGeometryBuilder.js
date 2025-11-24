import { LinePrimitiveBuilder } from "./LinePrimitiveBuilder.js";
import { TrimbimGeometryType } from "../../public-interfaces.js";
import { forEachArc, forEachSegment, get2DArcSectionsCount, get3DArcSectionsCount, pickOnArc, pickOnSegment } from "../pick-utils.js";
import { LineGeometryBuilder } from "./LineGeometryBuilder.js";
import { Arc3f, GraphicsContainer } from "../../TrimBim_generated/index.js";
export class GraphicsGeometryBuilder extends LineGeometryBuilder {
    geometryType = TrimbimGeometryType.GraphicsContainer;
    snapGeometryType = 1 /* GeometryType.LINE */;
    getGeometries(geometryIndex, buildIfEmpty = true) {
        const geometry = this.getCachedGeometryData(geometryIndex);
        if (!geometry.positions && buildIfEmpty) {
            const line = this.geometry.graphicsContainers(geometryIndex);
            this.build(line, geometry);
            this.calculateMemSizeAndCache(geometryIndex, geometry);
        }
        return geometry;
    }
    createGeometryPrototypes() {
        const line = new GraphicsContainer();
        for (let i = 0, l = this.geometry.graphicsContainersLength(); i < l; i++) {
            this.geometry.graphicsContainers(i, line);
            this.setGeometryPrototype(i, this.createGeometryPrototype(line));
        }
    }
    createGeometryPrototype(lines) {
        const lineSegmentsLength = lines.lineSegmentsLength();
        const arcsLength = lines.arcsLength();
        const totalLength = lineSegmentsLength * 6 + (LinePrimitiveBuilder.getTotalArcSectionsCount(lines) - 2 * arcsLength) * 6 + 6 * arcsLength;
        return {
            objectType: 1 /* ObjectType.LINE */,
            positionsLength: totalLength
        };
    }
    build(lines, buffer) {
        buffer.positions = new Float32Array(buffer.positionsLength);
        const positionPointer = LinePrimitiveBuilder.buildSegments(lines, buffer, 0);
        this.buildArcs(lines, buffer, positionPointer);
    }
    buildArcs(lines, buffer, positionPointer) {
        const arc = new Arc3f();
        for (let i = 0, l = lines.arcsLength(); i < l; i++) {
            lines.arcs(i, arc);
            positionPointer = LinePrimitiveBuilder.buildArcs(arc, buffer, positionPointer);
        }
    }
    pick(geometryIndex, ray, frustum) {
        return this.pickLine(geometryIndex, ray, frustum);
    }
    pickFace(geometryIndex, ray) {
        return;
    }
    pickLineWithCallback = (() => {
        const graphics = new GraphicsContainer();
        return (geometryIndex, ray, callback) => {
            this.geometry.graphicsContainers(geometryIndex, graphics);
            pickOnSegment(graphics, ray, callback);
            pickOnArc(graphics, ray, get2DArcSectionsCount, callback);
        };
    })();
    pickPoint = (() => {
        const hits = [];
        const graphics = new GraphicsContainer();
        return (geometryIndex, ray, frustum) => {
            hits.length = 0;
            this.geometry.graphicsContainers(geometryIndex, graphics);
            forEachSegment(graphics, (start, end) => {
                if (frustum.containsPoint(start))
                    hits.push({ point: start.clone() });
                if (frustum.containsPoint(end))
                    hits.push({ point: end.clone() });
            });
            forEachArc(graphics, (arcStart, arcMids, arcEnd) => {
                if (frustum.containsPoint(arcStart))
                    hits.push({ point: arcStart.clone() });
                if (frustum.containsPoint(arcEnd))
                    hits.push({ point: arcEnd.clone() });
            }, get3DArcSectionsCount);
            return hits;
        };
    })();
}
//# sourceMappingURL=GraphicsGeometryBuilder.js.map