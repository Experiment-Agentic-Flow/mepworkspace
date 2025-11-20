import { DoubleSide, MathUtils, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Sphere, SphereGeometry, Vector2, Vector3 } from 'three';
import { CubeTileQuadtreeNode } from "./CubeTileQuadtreeNode.js";
import { FileImageLoader } from "./FileImageLoader.js";
import { LruManager } from "./LruManager.js";
import { Rect } from "./Rect.js";
// helper class for latitude / longitude information
export class XYInfo {
    x;
    y;
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }
    // calculate the x and y from the bounding rect (cube)
    static fromRect(boundingSquare) {
        if (boundingSquare.size.x > 0 || boundingSquare.size.y > 0) {
            const x = boundingSquare.min.x + boundingSquare.size.x / 2;
            const y = boundingSquare.min.y + boundingSquare.size.y / 2;
            return new XYInfo(x, y);
        }
        return null;
    }
}
// helper class to hold tile info
export class TileInfo {
    level;
    x;
    y;
    constructor(level, x, y) {
        this.level = level;
        this.x = x;
        this.y = y;
    }
    toNameString() {
        return this.level + '_' + this.y + '_' + this.x;
    }
}
export class PlanarLodAnalyzer {
    settings;
    xOffset;
    clientHeight;
    debug;
    render;
    root;
    camera;
    #currentLevel = 1;
    #lruManager;
    #lastTimeVisible;
    #rootNode;
    #maxLodLevel;
    #matrix;
    #opacity = 1.0;
    #depthTest = true;
    #depthWrite = true;
    visible = true;
    constructor(settings, xOffset, clientHeight, debug, render, root, camera) {
        this.settings = settings;
        this.xOffset = xOffset;
        this.clientHeight = clientHeight;
        this.debug = debug;
        this.render = render;
        this.root = root;
        this.camera = camera;
        this.#maxLodLevel = this.getMaxLevel(settings.pixelHeight);
        this.#opacity = settings.opacity;
        this.#depthTest = settings.depthTest;
        this.#depthWrite = settings.depthWrite;
        this.createTransformationMatrix();
        this.createRootNode();
        // todo: pass this in
        this.#lruManager = new LruManager(300);
        if (this.debug) {
            this.addPrincipalPoint();
            this.addCenterPoint();
        }
    }
    getPlanarCenterPoint() {
        // Create planar vectors
        const normal = new Vector3(0, 0, -1).applyQuaternion(this.settings.quaternion);
        const right = new Vector3().crossVectors(normal, this.camera.up).normalize();
        const up = new Vector3().crossVectors(right, normal).normalize();
        // Create translation
        const cameraPosition = new Vector3().copy(this.settings.position);
        const centerX = this.settings.worldWidth / 2.0;
        const centerY = this.settings.worldHeight / 2.0;
        const scaleX = centerX - this.settings.principalPoint.x;
        const scaleY = this.settings.principalPoint.y - centerY;
        const position = cameraPosition.clone().addScaledVector(right, scaleX);
        position.addScaledVector(up, scaleY);
        position.addScaledVector(normal, this.settings.focalDistance);
        return position;
    }
    getRootNode() {
        return this.#rootNode;
    }
    setClientHeight(height) {
        this.clientHeight = height;
    }
    // call this from the render loop for now
    update() {
        if (this.#rootNode != null && this.clientHeight !== 0 && this.camera) {
            // Create array to hold requests
            const requestedGeometry = [];
            this.resetVisibility(this.#rootNode);
            // Root node should not be freed so touch it
            this.#lruManager.touch(this.#rootNode);
            if (this.checkTileVisibility(this.camera, this.#rootNode) && this.visible) {
                const priorityQueue = [];
                priorityQueue.push(this.#rootNode);
                while (priorityQueue.length > 0 && this.#rootNode) {
                    const element = priorityQueue.pop();
                    if (!element) {
                        continue;
                    }
                    const insideFrustum = this.checkTileVisibility(this.camera, element);
                    if (insideFrustum) {
                        // this element needs to be requested if it has not been requested and if it is not loaded (and there is room)
                        if (!element.loaded &&
                            !element.requested &&
                            this.#lruManager.numberOfTiles <= this.#lruManager.tileLimit) {
                            requestedGeometry.push(element);
                        }
                        // mark it as visible
                        element.visible = true;
                        // refresh it in the lru table
                        this.#lruManager.touch(element);
                        // level is based in the number of digits of then name
                        const level = element.level;
                        // make sure the level is not deeper than the level limit imposed by the image size
                        if (level <= this.#maxLodLevel) {
                            for (let i = 0; i < 4; i++) {
                                let childNode = element.children[i];
                                // If child does not exist create it
                                if (childNode == null) {
                                    childNode = new CubeTileQuadtreeNode(element.level + 1, element, i);
                                    childNode.boundingSquare = this.createChildAabb(i, element.boundingSquare);
                                    this.computeTileName(childNode);
                                    this.computeBoundingSphere(childNode);
                                    element.children[i] = childNode;
                                }
                                priorityQueue.push(childNode);
                            }
                        }
                    }
                }
                this.setNodeVisibility(this.#rootNode);
                this.#lruManager.freeMemory();
                // Check request array
                const numberOfRequests = requestedGeometry.length;
                for (let i = 0; i < numberOfRequests; i++) {
                    const geom = requestedGeometry[i];
                    this.requestTexture(geom);
                }
                this.#lastTimeVisible = true;
            }
            else if (this.#lastTimeVisible) {
                this.setNodeVisibility(this.#rootNode);
                this.#lastTimeVisible = false;
            }
        }
    }
    destroy() {
        if (this.#rootNode?.mesh) {
            this.removeNodes(this.#rootNode);
            this.#rootNode = undefined;
        }
    }
    setOpacity(opacity) {
        this.setNodeOpacity(this.#rootNode, opacity);
        this.#opacity = opacity;
        this.render();
    }
    setDepthTest(enable) {
        this.setNodeDepthTest(this.#rootNode, enable);
        this.#depthTest = enable;
        this.render();
    }
    setDepthWrite(enable) {
        this.setNodeDepthWrite(this.#rootNode, enable);
        this.#depthWrite = enable;
        this.render();
    }
    createTransformationMatrix() {
        const translation = this.getPlanarCenterPoint();
        // Create transformation matrix
        this.#matrix = new Matrix4();
        this.#matrix.compose(translation, this.settings.quaternion, new Vector3(1, 1, 1));
    }
    createRootNode() {
        this.#rootNode = new CubeTileQuadtreeNode(this.#currentLevel, null, 0);
        this.#rootNode.boundingSquare = new Rect(this.xOffset, 0, this.settings.worldWidth / 2.0, this.settings.worldHeight);
        this.computeTileName(this.#rootNode);
        this.requestTexture(this.#rootNode);
    }
    addPrincipalPoint() {
        const principalPoint = this.settings.worldPrincipalPoint;
        const sphereGeometry = new SphereGeometry(0.02);
        const sphereMaterial = new MeshBasicMaterial({ color: 0x0000ff });
        const sphere = new Mesh(sphereGeometry, sphereMaterial);
        sphere.position.copy(principalPoint);
        this.root.add(sphere);
    }
    addCenterPoint() {
        const position = this.getPlanarCenterPoint();
        const sphereGeometry = new SphereGeometry(0.02);
        const sphereMaterial = new MeshBasicMaterial({ color: 0x00ff00 });
        const sphere = new Mesh(sphereGeometry, sphereMaterial);
        sphere.position.copy(position);
        this.root.add(sphere);
    }
    getMaxLevel(resolution) {
        return 1 + Math.log(resolution / this.settings.tileHeight) / Math.log(2);
    }
    // create bounding box for child
    createChildAabb(childIndex, parentBoundingSquare) {
        let min = new Vector2(parentBoundingSquare.min.x, parentBoundingSquare.min.y);
        let max = new Vector2(parentBoundingSquare.max.x, parentBoundingSquare.max.y);
        // var dHalfLength = 0.5 * (max - min);
        const dHalfLength = max.clone().sub(min).multiplyScalar(0.5);
        const xHalfLength = new Vector2(dHalfLength.x, 0);
        const yHalfLength = new Vector2(0, dHalfLength.y);
        const cmin = min.clone();
        // var cmax = min + dHalfLength;
        const cmax = min.clone().add(dHalfLength);
        if (childIndex === 0) {
            min = cmin;
            max = cmax;
        }
        else if (childIndex === 1) {
            min = cmin.clone().add(xHalfLength);
            max = cmax.clone().add(xHalfLength);
        }
        else if (childIndex === 2) {
            min = cmin.clone().add(yHalfLength);
            max = cmax.clone().add(yHalfLength);
        }
        else if (childIndex === 3) {
            min = min.clone().add(xHalfLength).add(yHalfLength);
            max = cmax.clone().add(xHalfLength).add(yHalfLength);
        }
        const sizex = max.x - min.x;
        const sizeY = max.y - min.y;
        return new Rect(min.x, min.y, sizex, sizeY);
    }
    // set a node's visibility
    setNodeVisibility(node) {
        let retVal = false;
        if (node != null && node.loaded) {
            for (let i = 0; i < 4; i++) {
                const child = node.children[i];
                if (child != null) {
                    this.setNodeVisibility(child);
                }
            }
            // Set return value
            retVal = node.visible;
            const fovLevel = this.getFovLevel();
            // Hide levels that are not the current or lowest level
            if (node.level !== fovLevel && !node.name.includes('1_0_')) {
                node.visible = false;
            }
            // Only change visibility for the renderer if it has changed
            if (node.visible !== node.enabled) {
                node.enabled = node.visible;
            }
            // Only set tile bitmask if tile is visible
            if (node.visible) {
                const obj = this.root.getObjectByName(node.name);
                if (obj == null && this.root) {
                    this.root.add(node.mesh);
                }
                else {
                    node.mesh.visible = true;
                }
            }
        }
        return retVal;
    }
    // return true if a node (tile) should be visible, else false
    checkTileVisibility(cam, node) {
        if (!this.camera) {
            return false;
        }
        // Always display lowest level as last resort
        if (node.name.includes('1_0_'))
            return true;
        const inView = this.camera.frustum.intersectsSphere(node.boundingSphere);
        const fovLevel = this.getFovLevel();
        const visible = inView && node.level <= fovLevel;
        return visible;
    }
    getFovLevel() {
        const fovRange = (this.settings.maxFov - this.settings.minFov) / this.#maxLodLevel;
        const fovLevel = Math.ceil((this.settings.maxFov - this.camera.fov) / fovRange) + this.settings.lodAdjustment;
        const minLodLevel = Math.min(this.settings.minLodLevel, this.#maxLodLevel);
        return MathUtils.clamp(fovLevel, minLodLevel, this.#maxLodLevel);
    }
    // reset visibility for a node
    resetVisibility(node) {
        if (node != null && node.mesh != null) {
            //this.scene.remove(node.mesh);
            node.mesh.visible = false;
        }
        node.visible = false;
        node.children.forEach((child) => {
            if (child != null && child.loaded) {
                this.resetVisibility(child);
            }
        });
    }
    // request a texture for a node
    async requestTexture(node) {
        if (node == null) {
            return;
        }
        if (node.requested) {
            return;
        }
        node.requested = true;
        const url = this.settings.tilesUrl
            .replace('{level}', node.level.toString())
            .replace('{y}', node.tileY.toString())
            .replace('{x}', node.tileX.toString());
        const texture = await new FileImageLoader().getTexture(url).catch(() => { });
        if (texture) {
            this.useTexture(url, texture, node);
        }
    }
    useTexture(url, texture, node) {
        /* this will add a debug texture to the image*/
        if (this.debug) {
            const lastSlashIndex = url.lastIndexOf('/');
            const imageName = url.substr(lastSlashIndex + 1, 100);
            texture.image = this.addTextToTexture(texture, imageName);
        }
        // when load from network complete, load the geometry for the node
        this.loadGeometry(node, texture);
        node.loaded = true;
        this.render();
    }
    // load the geometry for a node and apply it's texture
    loadGeometry(node, texture) {
        if (texture == null) {
            // console.log('Error - LoadGeometry: imageBytes should not be null.');
            return;
        }
        if (!node.boundingSquare) {
            return;
        }
        try {
            const geometry = new PlaneGeometry(node.boundingSquare.width, node.boundingSquare.height);
            const material = new MeshBasicMaterial({
                side: DoubleSide,
                map: texture,
                transparent: this.#opacity < 1.0,
                opacity: this.#opacity,
                depthTest: this.#depthTest,
                depthWrite: this.#depthWrite
            });
            // Make sure that level 1 nodes have depth values that make 
            // them render underneath the other nodes
            if (node.level === 1) {
                material.polygonOffset = true;
                material.polygonOffsetFactor = 1;
                material.polygonOffsetUnits = 1;
            }
            geometry.computeBoundingSphere();
            texture.needsUpdate = true;
            node.geometry = geometry;
            node.renderer = material;
            node.mesh = new Mesh(geometry, material);
            const positionX = node.boundingSquare.min.x - this.settings.worldWidth / 2.0 + node.boundingSquare.width / 2.0;
            const positionY = this.settings.worldHeight / 2.0 - node.boundingSquare.min.y - node.boundingSquare.height / 2.0;
            const position = new Vector3(positionX, positionY);
            node.mesh.position.copy(position);
            node.mesh.applyMatrix4(this.#matrix);
            node.mesh.name = this.settings.id + '_' + node.level + '_' + node.tileY + '_' + node.tileX;
            node.mesh.renderOrder = node.level;
            node.loaded = true;
        }
        catch (err) {
            // console.log(err);
        }
    }
    // this is used for debugging
    // add the name of the image to the texture ... ex: 3_0_1.jpg
    addTextToTexture = (texture, text) => {
        // create canvas
        const canvas = document.createElement('canvas');
        canvas.width = texture.image.width;
        canvas.height = texture.image.height;
        // get context
        const context = canvas.getContext('2d');
        if (context) {
            context.save();
            context.scale(1, -1);
            context.drawImage(texture.image, 0, canvas.height * -1);
            context.restore();
            context.font = 12 + 'pt Arial';
            context.strokeStyle = 'red';
            context.strokeRect(0, 0, canvas.width, canvas.height);
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            context.fillStyle = 'red';
            context.fillText(text, canvas.width / 2, canvas.height / 2);
        }
        return canvas;
    };
    // compute the file name from node info
    computeTileName(node) {
        if (node.boundingSquare) {
            const tileInfo = this.calculateTileName(node.level, node.boundingSquare);
            if (tileInfo != null) {
                node.name = this.settings.id + '_' + tileInfo.toNameString();
                node.tileX = tileInfo.x;
                node.tileY = tileInfo.y;
            }
        }
    }
    // calculate tile name from the requested zoom level and bounding square
    calculateTileName(level, boundingSquare) {
        const xyInfo = XYInfo.fromRect(boundingSquare);
        if (xyInfo == null) {
            return null;
        }
        const nameX = Math.floor(xyInfo.x / boundingSquare.size.x);
        const nameY = Math.floor(xyInfo.y / boundingSquare.size.y);
        const result = new TileInfo(level, nameX, nameY);
        return result;
    }
    computeBoundingSphere(node) {
        const points = [
            new Vector3(node.boundingSquare.min.x - this.settings.worldWidth / 2.0, this.settings.worldHeight / 2.0 - node.boundingSquare.min.y, 0),
            new Vector3(node.boundingSquare.max.x - this.settings.worldWidth / 2.0, this.settings.worldHeight / 2.0 - node.boundingSquare.min.y, 0),
            new Vector3(node.boundingSquare.min.x - this.settings.worldWidth / 2.0, this.settings.worldHeight / 2.0 - node.boundingSquare.max.y, 0),
            new Vector3(node.boundingSquare.max.x - this.settings.worldWidth / 2.0, this.settings.worldHeight / 2.0 - node.boundingSquare.max.y, 0)
        ];
        points.forEach(point => point.applyMatrix4(this.#matrix));
        const center = new Vector3(node.boundingSquare.min.x - this.settings.worldWidth / 2.0 + node.boundingSquare.width / 2.0, this.settings.worldHeight / 2.0 - node.boundingSquare.min.y - node.boundingSquare.height / 2.0);
        center.applyMatrix4(this.#matrix);
        const radius = Math.max(...points.map(point => center.distanceTo(point)));
        node.boundingSphere = new Sphere(center, radius);
    }
    removeNodes(node) {
        if (node.children) {
            node.children.forEach((child) => this.removeNodes(child));
        }
        if (node.mesh) {
            node.unload();
            this.root.remove(node.mesh);
        }
    }
    setNodeOpacity(node, opacity) {
        node.children.forEach((child) => {
            if (child !== null) {
                this.setNodeOpacity(child, opacity);
            }
        });
        if (node.renderer) {
            node.renderer.transparent = opacity < 1.0;
            node.renderer.opacity = opacity;
        }
    }
    setNodeDepthTest(node, enable) {
        node.children.forEach((child) => {
            if (child !== null) {
                this.setNodeDepthTest(child, enable);
            }
        });
        if (node.renderer) {
            node.renderer.depthTest = enable;
            node.renderer.needsUpdate = true;
        }
    }
    setNodeDepthWrite(node, enable) {
        node.children.forEach((child) => {
            if (child !== null) {
                this.setNodeDepthWrite(child, enable);
            }
        });
        if (node.renderer) {
            node.renderer.depthWrite = enable;
            node.renderer.needsUpdate = true;
        }
    }
}
//# sourceMappingURL=PlanarLodAnalyzer.js.map