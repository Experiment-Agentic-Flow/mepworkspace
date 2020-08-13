import { PointerInput } from "../InputHandler";
import { Api } from "../Api";
import {
    DoubleSide,
    Geometry,
    Group,
    LinearFilter,
    Mesh,
    MeshBasicMaterial,
    Object3D,
    Points,
    PointsMaterial,
    RingGeometry,
    TextureLoader,
    Vector2,
    Vector3,
    Scene
} from "three";
import { mergeMap } from "rxjs/operators";
import { Subscription } from "rxjs";
import { autoApplyMixins, orthoScaleMixin } from "../../CustomObjects/ObjectMixins";
import { IIntersection, SnapType } from "./IIntersection";
import { WebglViewerEventName } from "../../interfaces";
import { ScreenRenderPass } from "../Rendering/ScreenRenderPass";

export class Cursor3D {
    private snapTypes: SnapType[];
    private _moveBehavior: Subscription;
    private surfaceCursor: Object3D;
    private pointCursor: Points;
    private edgeCursor: Points;
    private cursor: Object3D;
    private renderPass: ScreenRenderPass;
    private wasSubscribed: boolean;

    normal = new Vector3();
    intersection: IIntersection;

    position(): Vector3 {
        return this.cursor.position;
    }

    private createCursors(): void {
        const pointsGeometry = new Geometry();
        pointsGeometry.vertices.push(new Vector3());
        const textureLoader = new TextureLoader();

        const loadTexture = (url: string) => {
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
        const material = new MeshBasicMaterial({color: 0xffffff, depthTest: false, depthWrite: false, transparent: true, opacity: 0.3, side: DoubleSide});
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

    private createRenderPass(): void {
        this.renderPass = new ScreenRenderPass(new Scene(), this._api.camera.value);
        this._api.camera.subscribe(c => this.renderPass.camera = c);
        this.renderPass.clear = false;
        this._api.renderingManager.composer.addPass(this.renderPass);
    }

    constructor(private _api: Api) {
        this.createCursors();
        this.createRenderPass();
        this.cursor = this.surfaceCursor;
        this.initNavigationIntegration();
    }

    private initNavigationIntegration(): void {
        this.wasSubscribed = false;
        this._api.eventDispatcher.subscribe(WebglViewerEventName.NavigationStart, () => {
            if (this._moveBehavior) {
                this.unsubscribe();
                this.wasSubscribed = true;
            }
        });
        this._api.eventDispatcher.subscribe(WebglViewerEventName.NavigationEnd, () => {
            if (this.wasSubscribed) {
                this.subscribe(this.snapTypes);
                this.wasSubscribed = false;
            }
        });
    }

    public subscribe(snapTypes: SnapType[] = [SnapType.POINT, SnapType.EDGE, SnapType.SURFACE]): void {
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

    public unsubscribe(): void {
        this.wasSubscribed = false;
        if (!this._moveBehavior) return;

        this._moveBehavior.unsubscribe();
        this._moveBehavior = undefined;
        this.renderPass.scene.remove(this.surfaceCursor);
        this.renderPass.scene.remove(this.pointCursor);
        this.renderPass.scene.remove(this.edgeCursor);
        this._api.renderingManager.redraw();
    }

    async calculateIntersection(event: PointerInput): Promise<PointerInput> {
        event.intersection = await this._api.picker.pickSnapped(new Vector2(event.x, event.y), this.snapTypes);
        this.intersection = event.intersection;
        const intersection = this.intersection;

        this.cursor.visible = false;
        if (intersection) {
            this.cursor = intersection.snapType === SnapType.POINT ? this.pointCursor :
                intersection.snapType === SnapType.EDGE ? this.edgeCursor :
                    this.surfaceCursor;
            this.cursor.position.copy(intersection.point);

            if (intersection.normal) {
                this.normal.copy(this._api.camera.position).sub(intersection.point);
                const dot = this.normal.dot(intersection.normal);
                this.normal.copy(intersection.normal);
                if (dot < 0) this.normal.negate();
                this.cursor.lookAt(this.normal.clone().add(intersection.point));
            }

            this.cursor.updateMatrix();
            this.cursor.visible = true;
        }

        this._api.renderingManager.redraw();

        return event;
    }
}
