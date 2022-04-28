import { ByteBuffer } from "flatbuffers";
import * as fs from "fs";
import { Model } from "../TrimBim_generated";
export async function getTestModel(name) {
    const buffer = await fs.readFileSync("./packages/webgl-viewer-plugin-trimbim/test/test_models/" + name);
    const buf = new ByteBuffer(new Uint8Array(buffer));
    return Model.getRootAsModel(buf);
}
//# sourceMappingURL=ModelLoading.spec.js.map