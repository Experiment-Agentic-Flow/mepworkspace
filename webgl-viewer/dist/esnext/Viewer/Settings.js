import { BehaviorSubject } from "rxjs";
import { lengthUnits } from "./Helpers/Utils";
export class Settings {
    constructor() {
        this._defaultBackground = { topColor: "#FFFFFF", bottomColor: "#AAAAAA" };
        this._defaultColor = "#000000";
        this._defaultMaterialAttenuation = { mul: 0.5, add: 0.6 };
        this._defaultLengthUnit = "m" /* m */;
        this._defaultDecimals = 2;
        this._defaultCustomLengthFormatter = (distance) => {
            return `${Math.round(distance)} "unit"`;
        };
        this.backgroundSubject = new BehaviorSubject(this._defaultBackground);
        this.backgroundRotationSubject = new BehaviorSubject(0);
        this.colorSubject = new BehaviorSubject(this._defaultColor);
        this.materialAttenuationSubject = new BehaviorSubject(this._defaultMaterialAttenuation);
        this.orderIndependentTransparencySubject = new BehaviorSubject(true);
        this.hoverHighlightEnabledSubject = new BehaviorSubject(false);
        this.antialiasSubject = new BehaviorSubject(undefined); // undefined === automatic
        this.logarithmicDepthBufferSubject = new BehaviorSubject(undefined);
        this.lengthUnitSubject = new BehaviorSubject(this._defaultLengthUnit);
        this.decimalsSubject = new BehaviorSubject(this._defaultDecimals);
        this.customLengthFormatterSubject = new BehaviorSubject(this._defaultCustomLengthFormatter);
        this.useWebgl2 = true;
        this.animationTime = 1000;
        this.selectionColor = "#ffcc00";
        this.hoverColor = "#0000ff";
        this.staticRootUrl = undefined;
        this.snapDistance = 16;
        this.analyticsEnabled = true;
    }
    get background() {
        return this.backgroundSubject.value;
    }
    set background(value) {
        this.backgroundSubject.next(value || this._defaultBackground);
    }
    get backgroundRotation() {
        return this.backgroundRotationSubject.value;
    }
    set backgroundRotation(value) {
        this.backgroundRotationSubject.next(value);
    }
    get color() {
        return this.colorSubject.value;
    }
    set color(value) {
        this.colorSubject.next(value || this._defaultColor);
    }
    get materialAttenuation() {
        return this.materialAttenuationSubject.value;
    }
    set materialAttenuation(value) {
        this.materialAttenuationSubject.next(value || this._defaultMaterialAttenuation);
    }
    get orderIndependentTransparency() {
        return this.orderIndependentTransparencySubject.value;
    }
    set orderIndependentTransparency(value) {
        this.orderIndependentTransparencySubject.next(value === undefined ? true : value);
    }
    get hoverHighlightEnabled() {
        return this.hoverHighlightEnabledSubject.value;
    }
    set hoverHighlightEnabled(value) {
        this.hoverHighlightEnabledSubject.next(value === undefined ? false : value);
    }
    get antialias() {
        return this.antialiasSubject.value;
    }
    set antialias(value) {
        this.antialiasSubject.next(value);
    }
    get logarithmicDepthBuffer() {
        return this.logarithmicDepthBufferSubject.value;
    }
    set logarithmicDepthBuffer(value) {
        this.logarithmicDepthBufferSubject.next(value);
    }
    get lengthUnit() {
        return this.lengthUnitSubject.value;
    }
    set lengthUnit(value) {
        if (!(value in lengthUnits))
            throw new Error("Unsupported length unit: " + value);
        this.lengthUnitSubject.next(value);
    }
    get decimals() {
        return this.decimalsSubject.value;
    }
    set decimals(value) {
        this.decimalsSubject.next(value);
    }
    get customLengthFormatter() {
        return this.customLengthFormatterSubject.value;
    }
    set customLengthFormatter(value) {
        this.customLengthFormatterSubject.next(value);
    }
}
//# sourceMappingURL=Settings.js.map