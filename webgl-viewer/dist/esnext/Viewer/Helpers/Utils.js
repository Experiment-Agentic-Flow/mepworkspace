import { Box3, BufferAttribute, Color, Matrix4, Vector2, Vector3 } from "three";
import { Caster } from "../Picker/Caster";
export function getBoxCorners(box) {
    const min = box.min.x === Infinity ? new Vector3(-50, -50, -50) : box.min;
    const max = box.max.x === -Infinity ? new Vector3(50, 50, 50) : box.max;
    const corners = [];
    /*
      5____4
    1/___0/|
    | 6__|_7
    2/___3/
    0: max.x, max.y, max.z
    1: min.x, max.y, max.z
    2: min.x, min.y, max.z
    3: max.x, min.y, max.z
    4: max.x, max.y, min.z
    5: min.x, max.y, min.z
    6: min.x, min.y, min.z
    7: max.x, min.y, min.z
    */
    corners.push(new Vector3(max.x, max.y, max.z));
    corners.push(new Vector3(min.x, max.y, max.z));
    corners.push(new Vector3(min.x, min.y, max.z));
    corners.push(new Vector3(max.x, min.y, max.z));
    corners.push(new Vector3(max.x, max.y, min.z));
    corners.push(new Vector3(min.x, max.y, min.z));
    corners.push(new Vector3(min.x, min.y, min.z));
    corners.push(new Vector3(max.x, min.y, min.z));
    return corners;
}
// https://github.com/mrdoob/js/blob/dev/src/math/Ray.js
export function intersectBox(ray, box, target, backface = false) {
    let tmin, tmax, tymin, tymax, tzmin, tzmax;
    const invdirx = 1 / ray.direction.x, invdiry = 1 / ray.direction.y, invdirz = 1 / ray.direction.z;
    const origin = ray.origin;
    if (invdirx >= 0) {
        tmin = (box.min.x - origin.x) * invdirx;
        tmax = (box.max.x - origin.x) * invdirx;
    }
    else {
        tmin = (box.max.x - origin.x) * invdirx;
        tmax = (box.min.x - origin.x) * invdirx;
    }
    if (invdiry >= 0) {
        tymin = (box.min.y - origin.y) * invdiry;
        tymax = (box.max.y - origin.y) * invdiry;
    }
    else {
        tymin = (box.max.y - origin.y) * invdiry;
        tymax = (box.min.y - origin.y) * invdiry;
    }
    if (tmin > tymax || tymin > tmax)
        return null;
    // These lines also handle the case where tmin or tmax is NaN
    // (result of 0 * Infinity). x !== x returns true if x is NaN
    if (tymin > tmin || tmin !== tmin)
        tmin = tymin;
    if (tymax < tmax || tmax !== tmax)
        tmax = tymax;
    if (invdirz >= 0) {
        tzmin = (box.min.z - origin.z) * invdirz;
        tzmax = (box.max.z - origin.z) * invdirz;
    }
    else {
        tzmin = (box.max.z - origin.z) * invdirz;
        tzmax = (box.min.z - origin.z) * invdirz;
    }
    if (tmin > tzmax || tzmin > tmax)
        return null;
    if (tzmin > tmin || tmin !== tmin)
        tmin = tzmin;
    if (tzmax < tmax || tmax !== tmax)
        tmax = tzmax;
    // return point closest to the ray (positive side)
    if (tmax < 0)
        return null;
    if (box.containsPoint(ray.origin) || !backface) {
        return ray.at(tmin >= 0 ? tmin : tmax, target);
    }
    else {
        return ray.at(tmin >= 0 ? tmax : tmin, target);
    }
}
export function DirectionToSpherical(direction, up) {
    let y = 0.0;
    if (Math.abs(direction.x) < 0.002 && Math.abs(direction.y) < 0.002) {
        if (direction.z > 0) {
            y = Math.PI + calculateSphericalYAngle(up);
        }
        else {
            y = calculateSphericalYAngle(up);
        }
    }
    else {
        y = Math.atan2(direction.y, direction.x);
    }
    return new Vector2(Math.acos(direction.z), y);
}
export function calculateSphericalYAngle(up) {
    if (up.x === 0.0) {
        if (up.y > 0) {
            return Math.PI / 2;
        }
        else {
            return -Math.PI / 2;
        }
    }
    else if (up.y === 0) {
        if (up.x > 0) {
            return 0.0;
        }
        else {
            return Math.PI;
        }
    }
    else {
        const angle = Math.atan2(Math.abs(up.y), Math.abs(up.x));
        if (up.x < 0) {
            if (up.y < 0) {
                return angle + Math.PI;
            }
            else {
                return angle + Math.PI / 2;
            }
        }
        else {
            if (up.y < 0) {
                return angle + 1.5 * Math.PI;
            }
            else {
                return angle;
            }
        }
    }
}
export function calculateUpVector(direction, currentUp, newUp) {
    const sphericalDirection = DirectionToSpherical(direction, currentUp);
    const sphericalUp = new Vector2(sphericalDirection.x - Math.PI / 2.0, sphericalDirection.y);
    return SphericalToDirection(sphericalUp, newUp);
}
export function SphericalToDirection(sphericalCoordinates, vec) {
    return vec.set(Math.sin(sphericalCoordinates.x) * Math.cos(sphericalCoordinates.y), Math.sin(sphericalCoordinates.x) * Math.sin(sphericalCoordinates.y), Math.cos(sphericalCoordinates.x)).normalize();
}
export function closestPointBetweenRays(line0, line1) {
    const originDiff = new Vector3().subVectors(line0.origin, line1.origin);
    const a01 = -line0.direction.dot(line1.direction);
    const b0 = originDiff.dot(line0.direction);
    const c = originDiff.length();
    const determinant = Math.abs(1.0 - a01 * a01);
    let line0Parameter;
    if (determinant >= 0) {
        // lines are not parallel
        const fB1 = -originDiff.dot(line1.direction);
        const inverseDeterminant = 1.0 / determinant;
        line0Parameter = (a01 * fB1 - b0) * inverseDeterminant;
    }
    else {
        // lines are parallel, select any closest pair of points
        line0Parameter = -b0;
    }
    const ClosestPoint0 = new Vector3()
        .copy(line0.origin)
        .add(line0.direction.multiplyScalar(line0Parameter));
    return ClosestPoint0;
}
export function getTouchPoint(event) {
    const point = { x: 0, y: 0 };
    const touches = event.touches.length !== 0 ? event.touches : event.changedTouches;
    switch (touches.length) {
        case 1:
            point.x = touches[0].clientX;
            point.y = touches[0].clientY;
            break;
        case 2:
            point.x = (touches[0].clientX + touches[1].clientX) / 2;
            point.y = (touches[0].clientY + touches[1].clientY) / 2;
            break;
        case 3:
            point.x = (touches[0].clientX + touches[2].clientX) / 2;
            point.y = (touches[0].clientY + touches[2].clientY) / 2;
            break;
    }
    return point;
}
export function makeIterator(array, processItem) {
    let nextIndex = 0;
    return {
        next: () => {
            return nextIndex < array.length
                ? { value: processItem(array[nextIndex++]), done: false }
                : { value: undefined, done: true };
        }
    };
}
export function getRayIntersection(x, y, camera) {
    const vector = new Vector3();
    const raycaster = new Caster();
    vector.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1, 0.5);
    vector.unproject(camera);
    const dir = vector.sub(camera.position).normalize();
    raycaster.set(camera.position, dir);
    return {
        id: null,
        object: null,
        model: null,
        caster: raycaster
    };
}
export function rayToWorldPosition(ray, camera, point) {
    const dir = ray.direction;
    const distance = camera.position.distanceTo(point);
    return camera.position.clone().add(dir.multiplyScalar(distance));
}
export function copyToVector3(from, to) {
    to.x = from.x;
    to.y = from.y;
    to.z = from.z;
    return to;
}
export function colorToThreeJS(color) {
    const c = color;
    if (c.r !== undefined && c.g !== undefined && c.b !== undefined)
        return new Color(c.r, c.g, c.b);
    else if (typeof color === "number" || typeof color === "string")
        return new Color(color);
}
export function colorToRGB(color) {
    return threeJSToColorRGB(colorToThreeJS(color));
}
export function threeJSToColorRGB(color) {
    return { r: color.r, g: color.g, b: color.b };
}
export function color255ToThreeJS(color) {
    return new Color(color.r / 255, color.g / 255, color.b / 255);
}
export function transformModel(model, matrix) {
    if (matrix) {
        const newTransform = new Matrix4().fromArray(matrix.elements);
        const oldTransform = model.matrixWorld.clone();
        newTransform.decompose(model.position, model.quaternion, model.scale);
        const bbTransform = newTransform.multiply(oldTransform.getInverse(oldTransform));
        model.boundingBox.value.applyMatrix4(bbTransform);
        model.updateMatrixWorld(true);
        model.boundingBox.next(model.boundingBox.value);
    }
}
export function getBoundingBoxUnion(geometries) {
    const boundingBox = new Box3();
    geometries.forEach(geometry => {
        if (geometry.boundingBox) {
            geometry.computeBoundingBox();
            boundingBox.union(geometry.boundingBox);
        }
    });
    return boundingBox;
}
export const MILLIMETERS_IN_FOOT = 304.8;
export const MILLIMETERS_IN_INCH = 25.4;
export const INCHES_IN_FOOT = 12;
export const lengthUnits = {
    mm: { inMillimeters: 1, symbol: "mm" },
    cm: { inMillimeters: 1e1, symbol: "cm" },
    m: { inMillimeters: 1e3, symbol: "m" },
    km: { inMillimeters: 1e6, symbol: "km" },
    ft: { inMillimeters: MILLIMETERS_IN_FOOT, symbol: "ft" },
    in: { inMillimeters: MILLIMETERS_IN_INCH, symbol: "in" },
    yd: { inMillimeters: 914.4, symbol: "yd" },
    mi: { inMillimeters: 1609344, symbol: "mi" },
    custom: { inMillimeters: 1e3, symbol: "m" }
};
export function formatLength(millimeters, unit, decimals = 2) {
    const value = lengthUnits[unit];
    return `${roundToDecimals(millimeters / value.inMillimeters, decimals)} ${value.symbol}`;
}
function roundToDecimals(value, decimals) {
    const p = Math.pow(10, decimals);
    return Math.round(value * p) / p;
}
export const distanceFormatter = (lengthUnit, decimals) => {
    return (distance) => {
        return formatLength(distance * 1000, lengthUnit, decimals);
    };
};
export const positionFormatter = (position, lengthFormatter) => {
    return `X ${lengthFormatter(position.x)} | Y ${lengthFormatter(position.y)} | Z ${lengthFormatter(position.z)}`;
};
export function fillFloatArray(positions, vectors) {
    for (let i = 0; i < vectors.length; i++) {
        const v = vectors[i];
        const index = i * 3;
        positions[index] = v.x;
        positions[index + 1] = v.y;
        positions[index + 2] = v.z;
    }
}
export function createGeometryAttribute(geometry, attributeName, length, itemSize, arrayType) {
    let array;
    let attribute = attributeName === "index" ? geometry.getIndex() : geometry.getAttribute(attributeName);
    // minimize the number of array allocations, reallocate only if too small or 2x size
    if (attribute && attribute.array.length >= length * itemSize && attribute.array.length < length * itemSize * 2) {
        attribute.count = length;
        attribute.updateRange.count = length * itemSize;
        attribute.needsUpdate = true;
    }
    else {
        array = new arrayType(length * itemSize);
        attribute = new BufferAttribute(array, itemSize);
        if (attributeName === "index")
            geometry.setIndex(attribute);
        else
            geometry.setAttribute(attributeName, attribute);
    }
    return attribute;
}
export function getFileBuffer(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = event => {
            const target = event.target;
            resolve(target.result);
        };
        reader.onerror = e => {
            console.error(e);
            return reject(e);
        };
        reader.readAsArrayBuffer(file);
    });
}
export async function toImage(blob) {
    if (typeof createImageBitmap === "undefined") {
        return new Promise(async (resolve, reject) => {
            const img = new Image();
            img.src = URL.createObjectURL(blob);
            img.onload = () => resolve(img);
            img.onerror = () => reject("Image did not load");
        });
    }
    try {
        // @ts-ignore
        return await createImageBitmap(blob, { imageOrientation: "flipY" });
    }
    catch (e) {
        return await createImageBitmap(blob); // firefox does not support options argument
    }
}
export class Vector3Const {
}
Vector3Const.zero = Object.freeze(new Vector3(0, 0, 0));
Vector3Const.one = Object.freeze(new Vector3(1, 1, 1));
Vector3Const.up = Object.freeze(new Vector3(0, 0, 1));
Vector3Const.down = Object.freeze(new Vector3(0, 0, -1));
Vector3Const.forward = Object.freeze(new Vector3(0, 1, 0));
Vector3Const.back = Object.freeze(new Vector3(0, -1, 0));
Vector3Const.right = Object.freeze(new Vector3(1, 0, 0));
Vector3Const.left = Object.freeze(new Vector3(-1, 0, 0));
//# sourceMappingURL=Utils.js.map