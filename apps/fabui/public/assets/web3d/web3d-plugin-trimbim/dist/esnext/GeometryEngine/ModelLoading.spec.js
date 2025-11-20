import { ByteBuffer } from "flatbuffers";
import * as fs from "fs";
import { Model } from "../TrimBim_generated/index.js";
export async function getTestModel(name) {
    return getModel("./packages/web3d-plugin-trimbim/test/test_models/" + name);
}
export async function getModel(name) {
    const buffer = await fs.readFileSync(name);
    const buf = new ByteBuffer(new Uint8Array(buffer));
    return Model.getRootAsModel(buf);
}
//# sourceMappingURL=ModelLoading.spec.js.map