import { flatbuffers } from "flatbuffers";
import { Trimble } from "../TrimBim_generated";
import * as fs from "fs";
export const getTestModel = async () => {
    const buffer1 = await fs.readFileSync("./packages/TrimbimPlugin/test/test_models/Column_02_AC15.trb");
    const buf1 = new flatbuffers.ByteBuffer(new Uint8Array(buffer1));
    return Trimble.Technology.TrimBim.Fbs.Model.getRootAsModel(buf1);
};
//# sourceMappingURL=ModelLoading.spec.js.map