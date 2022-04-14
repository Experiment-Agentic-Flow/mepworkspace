import {XRManager} from "./XRManager";

/** @deprecated use XRManager */
export class VRManager {
    static async isVRAvailable(): Promise<boolean> {
        return XRManager.isVRAvailable();
    }
}