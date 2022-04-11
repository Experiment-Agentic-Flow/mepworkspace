import { MaterialManager } from "./MaterialManager";

import { MessageType } from "./WorkerMessages";
import { getTestModel } from "./ModelLoading.spec";
import { expect } from "chai";
import {IMetaMaterial} from "../common";
import {Color} from "three";

describe("MaterialManager", () => {
    let materialManager: MaterialManager;
    let sentMessage: any;

    before(async () => {
        const model = await getTestModel("Column_02_AC15.trb");
        const postMessage = (message: any) => (sentMessage = message);

        materialManager = new MaterialManager("", undefined, postMessage);
        materialManager.sendModelMaterials(model);
    });

    it("should be able to add new materials", function() {
        const material: IMetaMaterial = {
            color: new Color(0xff0000),
            opacity: 1
        };

        // @ts-ignore
        const beforeLength = materialManager.materials.length;
        materialManager.sendMaterials([material]);
        // @ts-ignore
        const afterLength = materialManager.materials.length;

        expect(beforeLength).to.equal(afterLength - 1);
        expect(sentMessage.type).to.equal(MessageType.ADD_MATERIAL);
        expect(sentMessage.materials[0].color).eql(new Color(0xff0000));
        expect(sentMessage.materials[0].opacity).equal( 1);
    });
});
