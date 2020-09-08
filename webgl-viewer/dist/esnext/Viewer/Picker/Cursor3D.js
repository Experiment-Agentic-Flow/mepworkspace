import { DoubleSide, Geometry, Group, LinearFilter, Mesh, MeshBasicMaterial, Points, PointsMaterial, RingGeometry, TextureLoader, Vector2, Vector3, Scene } from "three";
import { mergeMap } from "rxjs/operators";
import { autoApplyMixins, orthoScaleMixin } from "../../CustomObjects/ObjectMixins";
import { ScreenRenderPass } from "../Rendering/ScreenRenderPass";
export class Cursor3D {
    constructor(_api) {
        this._api = _api;
        this.normal = new Vector3();
        this.createCursors();
        this.createRenderPass();
        this.cursor = this.surfaceCursor;
        this.initNavigationIntegration();
    }
    position() {
        return this.cursor.position;
    }
    createCursors() {
        const pointsGeometry = new Geometry();
        pointsGeometry.vertices.push(new Vector3());
        const textureLoader = new TextureLoader();
        const loadTexture = (url) => {
            return textureLoader.load(this._api.staticRootUrl + url, (t) => {
                t.premultiplyAlpha = false;
                t.generateMipmaps = false;
                t.minFilter = LinearFilter;
                t.magFilter = LinearFilter;
                t.needsUpdate = true;
            });
        };
        // Surface
        const markerMaterial = new PointsMaterial({
            map: loadTexture("images/snap_face.png"),
            transparent: true,
            depthWrite: false,
            depthTest: false,
            sizeAttenuation: false,
            alphaTest: 0,
            size: 15
        });
        this.surfaceCursor = new Group();
        const points = new Points(pointsGeometry, markerMaterial);
        points.renderOrder = 1;
        this.surfaceCursor.add(points);
        const material = new MeshBasicMaterial({ color: 0xffffff, depthTest: false, depthWrite: false, transparent: true, opacity: 0.3, side: DoubleSide });
        const ringGeometry = new RingGeometry(2, 2.25, 4);
        ringGeometry.translate(0, 0, 0.01);
        ringGeometry.rotateZ(Math.PI / 4);
        const ringMesh = new Mesh(ringGeometry, material);
        Object.assign(ringMesh, autoApplyMixins(orthoScaleMixin(1).orthoScale));
        this.surfaceCursor.add(ringMesh);
        this.surfaceCursor.renderOrder = 1;
        // Point
        this.pointCursor = new Points(pointsGeometry, new PointsMaterial({
            map: loadTexture("images/snap_point.png"),
            transparent: true,
            depthWrite: false,
            depthTest: false,
            sizeAttenuation: false,
            size: 15
        }));
        // Edge
        this.edgeCursor = new Points(pointsGeometry, new PointsMaterial({
            map: loadTexture("images/snap_edge.png"),
            transparent: true,
            depthWrite: false,
            depthTest: false,
            sizeAttenuation: false,
            size: 15,
        }));
    }
    createRenderPass() {
        this.renderPass = new ScreenRenderPass(new Scene(), this._api.camera.value);
        this._api.camera.subscribe(c => this.renderPass.camera = c);
        this.renderPass.clear = false;
        this._api.renderingManager.composer.addPass(this.renderPass);
    }
    initNavigationIntegration() {
        this.wasSubscribed = false;
        this._api.eventDispatcher.subscribe("navigationstart" /* NavigationStart */, () => {
            if (this._moveBehavior) {
                this.unsubscribe();
                this.wasSubscribed = true;
            }
        });
        this._api.eventDispatcher.subscribe("navigationend" /* NavigationEnd */, () => {
            if (this.wasSubscribed) {
                this.subscribe(this.snapTypes);
                this.wasSubscribed = false;
            }
        });
    }
    subscribe(snapTypes = [2 /* POINT */, 1 /* EDGE */, 0 /* SURFACE */]) {
        this.snapTypes = snapTypes;
        this._moveBehavior = this._api.inputHandler.pointerMove$
            .pipe(mergeMap(e => this.calculateIntersection(e)))
            .subscribe();
        this.surfaceCursor.visible = false;
        this.renderPass.scene.add(this.surfaceCursor);
        this.pointCursor.visible = false;
        this.renderPass.scene.add(this.pointCursor);
        this.edgeCursor.visible = false;
        this.renderPass.scene.add(this.edgeCursor);
        this._api.renderingManager.redraw();
    }
    unsubscribe() {
        this.wasSubscribed = false;
        if (!this._moveBehavior)
            return;
        this._moveBehavior.unsubscribe();
        this._moveBehavior = undefined;
        this.renderPass.scene.remove(this.surfaceCursor);
        this.renderPass.scene.remove(this.pointCursor);
        this.renderPass.scene.remove(this.edgeCursor);
        this._api.renderingManager.redraw();
    }
    async calculateIntersection(event) {
        event.intersection = await this._api.picker.pickSnapped(new Vector2(event.x, event.y), this.snapTypes);
        this.intersection = event.intersection;
        const intersection = this.intersection;
        this.cursor.visible = false;
        if (intersection) {
            this.cursor = intersection.snapType === 2 /* POINT */ ? this.pointCursor :
                intersection.snapType === 1 /* EDGE */ ? this.edgeCursor :
                    this.surfaceCursor;
            this.cursor.position.copy(intersection.point);
            if (intersection.normal) {
                this.normal.copy(this._api.camera.position).sub(intersection.point);
                const dot = this.normal.dot(intersection.normal);
                this.normal.copy(intersection.normal);
                if (dot < 0)
                    this.normal.negate();
                this.cursor.lookAt(this.normal.clone().add(intersection.point));
            }
            this.cursor.updateMatrix();
            this.cursor.visible = true;
        }
        this._api.renderingManager.redraw();
        return event;
    }
}
//# sourceMappingURL=Cursor3D.js.map