import { XRManager } from "./XRManager";
/** @deprecated use XRManager */
export class VRManager {
    static async isVRAvailable() {
        return XRManager.isVRAvailable();
    }
}
//# sourceMappingURL=VRManager.js.map