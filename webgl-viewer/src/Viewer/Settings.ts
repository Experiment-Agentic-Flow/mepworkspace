import {
    BackgroundSetting,
    Color,
    LengthUnit,
    CustomLengthFormatter,
    MaterialAttenuationSetting,
    Settings as ISettings,
} from "../interfaces";
import { BehaviorSubject } from "rxjs";
import { lengthUnits } from "./Helpers/Utils";

export class Settings implements ISettings {
    private _defaultBackground: BackgroundSetting = {topColor: "#FFFFFF", bottomColor: "#AAAAAA"};
    private _defaultColor: Color = "#000000";
    private _defaultMaterialAttenuation: MaterialAttenuationSetting = {mul: 0.5, add: 0.6};
    private _defaultLengthUnit: LengthUnit = LengthUnit.m;
    private _defaultDecimals: number = 2;
    private _defaultCustomLengthFormatter: CustomLengthFormatter =
        (distance: number) => {
            return `${Math.round(distance)} "unit"`;
        };

    backgroundSubject = new BehaviorSubject<BackgroundSetting>(this._defaultBackground);
    backgroundRotationSubject = new BehaviorSubject<number>(0);
    colorSubject = new BehaviorSubject<Color>(this._defaultColor);
    materialAttenuationSubject = new BehaviorSubject<MaterialAttenuationSetting>(this._defaultMaterialAttenuation);
    orderIndependentTransparencySubject = new BehaviorSubject<boolean>(true);
    hoverHighlightEnabledSubject = new BehaviorSubject<boolean>(false);
    antialiasSubject = new BehaviorSubject<boolean>(undefined);  // undefined === automatic
    logarithmicDepthBufferSubject = new BehaviorSubject<boolean>(undefined);

    lengthUnitSubject = new BehaviorSubject<LengthUnit>(this._defaultLengthUnit);
    decimalsSubject = new BehaviorSubject<number>(this._defaultDecimals);
    customLengthFormatterSubject = new BehaviorSubject<CustomLengthFormatter>(this._defaultCustomLengthFormatter);

    get background(): BackgroundSetting {
        return this.backgroundSubject.value;
    }

    set background(value: BackgroundSetting) {
        this.backgroundSubject.next(value || this._defaultBackground);
    }

    get backgroundRotation(): number {
        return this.backgroundRotationSubject.value;
    }

    set backgroundRotation(value: number) {
        this.backgroundRotationSubject.next(value);
    }

    get color(): Color {
        return this.colorSubject.value;
    }

    set color(value: Color) {
        this.colorSubject.next(value || this._defaultColor);
    }

    get materialAttenuation(): MaterialAttenuationSetting {
        return this.materialAttenuationSubject.value;
    }

    set materialAttenuation(value: MaterialAttenuationSetting) {
        this.materialAttenuationSubject.next(value || this._defaultMaterialAttenuation);
    }

    get orderIndependentTransparency(): boolean {
        return this.orderIndependentTransparencySubject.value;
    }

    set orderIndependentTransparency(value: boolean) {
        this.orderIndependentTransparencySubject.next(value === undefined ? true : value);
    }

    get hoverHighlightEnabled(): boolean {
        return this.hoverHighlightEnabledSubject.value;
    }

    set hoverHighlightEnabled(value: boolean) {
        this.hoverHighlightEnabledSubject.next(value === undefined ? false : value);
    }

    get antialias(): boolean {
        return this.antialiasSubject.value;
    }

    set antialias(value: boolean) {
        this.antialiasSubject.next(value);
    }

    get logarithmicDepthBuffer(): boolean {
        return this.logarithmicDepthBufferSubject.value;
    }

    set logarithmicDepthBuffer(value: boolean) {
        this.logarithmicDepthBufferSubject.next(value);
    }

    get lengthUnit(): LengthUnit {
        return this.lengthUnitSubject.value;
    }

    set lengthUnit(value: LengthUnit) {
        if (!(value in lengthUnits)) throw new Error("Unsupported length unit: " + value);
        this.lengthUnitSubject.next(value);
    }

    get decimals(): number {
        return this.decimalsSubject.value;
    }

    set decimals(value: number) {
        this.decimalsSubject.next(value);
    }

    get customLengthFormatter(): CustomLengthFormatter {
        return this.customLengthFormatterSubject.value;
    }

    set customLengthFormatter(value: CustomLengthFormatter){
        this.customLengthFormatterSubject.next(value);
    }

    useWebgl2: boolean = true;
    animationTime = 1000;
    selectionColor = "#ffcc00";
    hoverColor = "#0000ff";
    staticRootUrl: string = undefined;
    snapDistance = 16;
    analyticsEnabled = true;
}
