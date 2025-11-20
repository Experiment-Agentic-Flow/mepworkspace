export class CubeTileQuadtreeNode {
    level;
    parent;
    index;
    name;
    children;
    boundingSquare;
    boundingSphere;
    loaded;
    visible;
    requested;
    geometry;
    renderer;
    tileX;
    tileY;
    enabled;
    mesh;
    boundingBox;
    boundingBoxHelper;
    constructor(level, parent, index, name = '') {
        this.level = level;
        this.parent = parent;
        this.index = index;
        this.name = name;
        this.children = new Array(4);
        this.loaded = false;
        this.visible = true;
        this.requested = false;
    }
    addChild(child) {
        this.children[child.index] = child;
        child.parent = this;
    }
    unload() {
        if (this.geometry) {
            this.geometry.dispose();
            this.geometry = undefined;
        }
        if (this.renderer) {
            const texture = this.renderer?.map;
            texture?.dispose();
            this.renderer.dispose();
            this.renderer = undefined;
        }
        this.loaded = false;
        this.requested = false;
    }
}
//# sourceMappingURL=CubeTileQuadtreeNode.js.map