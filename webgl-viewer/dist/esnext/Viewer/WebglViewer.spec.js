import { expect, use } from "chai";
import * as chaiAsPromised from 'chai-as-promised';
// @ts-ignore
use(chaiAsPromised.default);
import { WebglViewer } from "./WebglViewer";
describe("WebglViewer", () => {
    let viewer;
    beforeEach(() => {
        // jsdom dont support custom elements yet, so lets instanciate viewer with a hack
        viewer = Object.create(WebglViewer.prototype);
        viewer.initApiForJsdom();
    });
    it("unknown model type error", () => {
        expect(viewer.load("bad-model-type")).to.be.rejectedWith("Unknown model type: bad-model-type");
    });
});
//# sourceMappingURL=WebglViewer.spec.js.map