import { Vector3, Quaternion, SphereGeometry, MeshBasicMaterial, Mesh, Group, BufferGeometry, LineBasicMaterial, Line, Raycaster, PointLight, AmbientLight } from "three";
import { Tool } from "./Tool.js";
import { Vector3Const } from "../Helpers/common-utils.js";
import { XRControllerModelFactory } from "three/examples/jsm/webxr/XRControllerModelFactory.js";
/**
 * Simple navigation in VR, based on WebXR and the GamePad API
 * NB: Experimental.
 */
export class XRNavigation extends Tool {
    static get Name() { return "xrNavigation"; }
    hapticsEnabled = true;
    useRealControllerModels = true;
    teleportEnabled = true;
    _enabled;
    _initialized = false;
    _api;
    _speed = 0;
    _refOrientation;
    _artificialRotationInProgress = false;
    _artificialRotation = 0;
    vrCam;
    cameraRig;
    controllerContainer = new Group();
    raycaster = new Raycaster;
    BASE_SPEED = 0.015;
    ACC = 50e-6;
    ARTIFICIAL_ROT_ANGLE = Math.PI / 8;
    ACCELERATION_THRESHOLD = 0.75;
    INSTANT_BRAKE_THRESHOLD = 0.05;
    get name() { return XRNavigation.Name; }
    get enabled() { return this._enabled; }
    set enabled(value) {
        if (this._enabled === value)
            return;
        this._enabled = value;
        if (this._enabled)
            this._api.renderingManager.addAnimationFrameListener(this.update);
        else {
            this._api.renderingManager.removeAnimationFrameListener(this.update);
            this.disable();
        }
    }
    get _session() {
        return this._api.renderingManager.renderer.xr.getSession();
    }
    constructor(api) {
        super();
        this._api = api;
        this._refOrientation = new Quaternion();
        this.vrCam = this._api.renderingManager.xr.toVRCamera(api.camera);
        this.vrCam.getWorldQuaternion(this._refOrientation);
    }
    initialize() {
        if (!this._api.renderingManager?.xr?.cameraRig)
            return;
        this._initialized = true;
        const previouslyInitialized = !!this.cameraRig;
        this.cameraRig = this._api.renderingManager.xr.cameraRig;
        this.cameraRig.add(this.controllerContainer);
        this._api.scene.add(this.cameraRig);
        if (previouslyInitialized)
            return;
        let selectorRay;
        { // Selector ray:
            const geom = new BufferGeometry().setFromPoints([new Vector3(), new Vector3(0, 0, -1).normalize().multiplyScalar(100)]);
            const mat = new LineBasicMaterial({ color: 0xaaffcc });
            mat.transparent = true;
            mat.opacity = 0.8;
            selectorRay = new Line(geom, mat);
        }
        // Initialize controllers:
        const xr = this._api.renderingManager.renderer.xr;
        for (let i = 0; i < 2; ++i) {
            const controller = xr.getController(i);
            controller.add(selectorRay.clone());
            this.controllerContainer.add(controller);
            const controllerGrip = xr.getControllerGrip(i);
            controllerGrip.add(this.createControllerObject(controllerGrip));
            this.controllerContainer.add(controllerGrip);
            controller.addEventListener('selectstart', (e) => { this.onSelect(true, e.target, e.data.gamepad); });
            controller.addEventListener('selectend', (e) => { this.onSelect(false, e.target, e.data.gamepad); });
            controller.addEventListener('squeezestart', (e) => { this.onSqueeze(true, e.target, e.data.gamepad); });
            controller.addEventListener('squeezeend', (e) => { this.onSqueeze(false, e.target, e.data.gamepad); });
        }
        { // Lights, required by controller materials:
            // TODO: Use Web3D materials instead, as in GLTF plugin, to avoid adding light?
            const light0 = new AmbientLight(0xffffff, 0.5);
            const light1 = new PointLight(0xffffff, 5);
            const light2 = new PointLight(0xffffff, 5);
            light1.position.set(-0.5, -0.5, 1);
            light2.position.set(0.5, 0.5, 1);
            this.controllerContainer.add(light0);
            this.controllerContainer.add(light1);
            this.controllerContainer.add(light2);
        }
    }
    disable() {
        this._api.scene.remove(this.cameraRig);
        this._initialized = false;
    }
    update = (() => {
        const that = this;
        let previousTimestamp = 0;
        let delta = 0;
        return (timestamp) => {
            delta = timestamp - previousTimestamp;
            previousTimestamp = timestamp;
            if (that.enabled) {
                if (!that._initialized)
                    that.initialize();
                that.move(delta);
            }
        };
    })();
    hapticsPulse(gamepad, intensity = 0.5, duration = 100) {
        if (!this.hapticsEnabled)
            return;
        void gamepad?.vibrationActuator?.playEffect("dual-rumble", {
            startDelay: 0,
            duration,
            weakMagnitude: intensity,
            strongMagnitude: intensity,
        });
    }
    onSelect(value, controller, gamepad) {
        if (value && controller)
            this.hapticsPulse(gamepad, 0.25, 100);
        this.dispatchButtonEvent(0, value, controller, gamepad);
    }
    onSqueeze(value, controller, gamepad) {
        if (value && controller)
            this.hapticsPulse(gamepad, 0.25, 200);
        this.dispatchButtonEvent(1, value, controller, gamepad);
        if (this.teleportEnabled && value)
            this.pick(controller, (int) => {
                if (int.point && int.normal) {
                    const camPos = this._api.renderingManager.xr.cameraRig.position;
                    camPos.copy(int.point);
                    camPos.add(int.normal); // Offset away from surface
                    camPos.z += 1.70 - int.normal.dot(Vector3Const.up); // Body height
                }
            });
    }
    dispatchButtonEvent(buttonIndex, value, controller, gamepad) {
        this.pick(controller, (int) => {
            if (!int)
                return;
            this._api.inputHandler.container.dispatchEvent(new CustomEvent('xrControllerEvent', { detail: {
                    hand: gamepad?.hand || "right",
                    type: value ? "pressed" : "released",
                    buttonId: buttonIndex,
                    position: int.caster.ray.origin.clone(),
                    rayDirection: int.caster.ray.direction.clone(),
                    intersection: int,
                } }));
        });
    }
    move = (() => {
        const camQuat = new Quaternion();
        const camDir = new Vector3();
        const newCamDir = new Vector3();
        const target = new Vector3();
        return (delta) => {
            if (!this._session)
                return;
            const sources = this._session.inputSources;
            if (!sources)
                return;
            const cameraRig = this._api.renderingManager.xr.cameraRig;
            if (!cameraRig)
                return;
            let axisSumX = 0.0;
            let axisSumY = 0.0;
            // https://www.w3.org/TR/webxr-gamepads-module-1/
            for (const source of sources) {
                const axes = source.gamepad ? source.gamepad.axes : undefined;
                if (axes && axes.length === 4) {
                    axisSumX += axes[0];
                    axisSumY -= axes[1];
                    axisSumX += axes[2];
                    axisSumY -= axes[3];
                }
            }
            this.vrCam = this._api.camera;
            this.vrCam.getWorldQuaternion(camQuat);
            camDir.set(0, 0, -1).applyQuaternion(camQuat);
            // Instant braking:
            if (this._speed > 0 && axisSumY < this.INSTANT_BRAKE_THRESHOLD || this._speed < 0 && axisSumY > -this.INSTANT_BRAKE_THRESHOLD)
                this._speed = 0;
            // Accelerating:
            if (Math.abs(axisSumY) > this.ACCELERATION_THRESHOLD)
                this._speed += axisSumY * Math.pow(axisSumY, 2) * this.ACC * delta;
            else
                this._speed *= Math.pow(Math.abs(axisSumY), 0.01 * delta);
            // Navigation:
            const baseSpeed = this.BASE_SPEED * axisSumY * Math.min(axisSumY * axisSumY, 0.2);
            const dTot = (baseSpeed + this._speed) * delta;
            cameraRig.position.addScaledVector(camDir, dTot);
            // Artificial rotation:
            let artificialRotationDelta = 0.0;
            if (Math.abs(axisSumY) < 0.5 && Math.abs(axisSumX) > 0.75) {
                if (!this._artificialRotationInProgress) {
                    if (sources[0])
                        this.hapticsPulse(sources[0].gamepad, 0.25, 50);
                    if (sources[1])
                        this.hapticsPulse(sources[1].gamepad, 0.25, 50);
                    this._artificialRotationInProgress = true;
                    artificialRotationDelta -= Math.sign(axisSumX) * this.ARTIFICIAL_ROT_ANGLE;
                }
            }
            if (Math.abs(axisSumX) < 0.7)
                this._artificialRotationInProgress = false;
            this._artificialRotation += artificialRotationDelta;
            cameraRig.getWorldDirection(newCamDir);
            newCamDir.applyAxisAngle(Vector3Const.up, artificialRotationDelta);
            cameraRig.getWorldPosition(target);
            cameraRig.lookAt(target.add(newCamDir));
        };
    })();
    createControllerObject = (() => {
        let factory;
        return (controller) => {
            if (this.useRealControllerModels) { // Fetch and render actual controller model:
                if (!factory)
                    factory = new XRControllerModelFactory();
                return factory.createControllerModel(controller);
            }
            else { // Render dummy model:
                const geom = new SphereGeometry(0.05, 5, 5);
                const mat = new MeshBasicMaterial({ color: 0x333333 });
                return new Mesh(geom, mat);
            }
        };
    })();
    getRay(controller) {
        controller.updateMatrixWorld();
        this.raycaster.setFromXRController(controller);
        return this.raycaster.ray;
    }
    pick(controller, callback) {
        const ray = this.getRay(controller);
        const intersections = this._api.inputHandler.picker.pickRay(ray, undefined);
        intersections.then(int => {
            if (!int)
                return;
            int.snapType = 0; // Controller ray picks surfaces only
            callback(int);
        });
    }
}
//# sourceMappingURL=XRNavigation.js.map