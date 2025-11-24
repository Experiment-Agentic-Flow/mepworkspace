export class PassComposer {
    api;
    renderingManager;
    mainRenderTarget;
    renderTarget;
    fxaaEnabled;
    beforeMainPasses = [];
    beforeSelectionPasses = [];
    afterSelectionPasses = [];
    beforeAntialiasingPasses = [];
    afterAntialiasingPasses = [];
    constructor(api, renderingManager) {
        this.api = api;
        this.renderingManager = renderingManager;
        this.api.settingsDispatcher.subscribe("antialias", () => this.updateFxaa());
        this.api.settingsDispatcher.subscribe("fxaa", () => this.updateFxaa());
    }
    get colorTexture() {
        return this.renderTarget.texture;
    }
    get normalTexture() {
        return this.edgesAndSsaoRenderPass.normalTexture;
    }
    get depthTexture() {
        return this.renderTarget.depthTexture;
    }
    isCubeBackground() {
        return this.background.isCube();
    }
    addPassBeforeMain(pass) {
        this.beforeMainPasses.push(pass);
    }
    addPassBeforeSelection(pass) {
        this.beforeSelectionPasses.push(pass);
    }
    addPassAfterSelection(pass) {
        this.afterSelectionPasses.push(pass);
    }
    addPassBeforeAntialiasing(pass) {
        this.beforeAntialiasingPasses.push(pass);
    }
    addPassAfterAntialiasing(pass) {
        this.afterAntialiasingPasses.push(pass);
    }
    sortPasses(passes) {
        passes.sort((p1, p2) => {
            return (p1.renderOrder ?? 0) - (p2.renderOrder ?? 0);
        });
    }
    renderPasses(passes, renderTarget, renderToScreen) {
        const rt = renderTarget;
        this.sortPasses(passes);
        for (const p of passes) {
            p.renderToScreen = renderToScreen;
            p.render(this.renderingManager.renderer, p.needsSwap ? rt : null, p.needsSwap ? null : rt, undefined, undefined);
        }
    }
    setSize(width, height) {
        this.mainRenderTarget.setSize(width, height);
        this.renderTarget.setSize(width, height);
        this.selectionEffectPass.setSize(width, height);
        this.beforeMainPasses.forEach(p => p.setSize(width, height));
        this.beforeSelectionPasses.forEach(p => p.setSize(width, height));
        this.afterSelectionPasses.forEach(p => p.setSize(width, height));
        this.beforeAntialiasingPasses.forEach(p => p.setSize(width, height));
        this.afterAntialiasingPasses.forEach(p => p.setSize(width, height));
    }
    dispose() {
        this.background.dispose();
        this.edgesAndSsaoRenderPass.dispose();
        this.selectionEffectPass.dispose();
        this.mainRenderTarget.dispose();
        this.renderTarget.dispose();
        this.beforeMainPasses.forEach(p => p.dispose());
        this.beforeSelectionPasses.forEach(p => p.dispose());
        this.afterSelectionPasses.forEach(p => p.dispose());
        this.beforeAntialiasingPasses.forEach(p => p.dispose());
        this.afterAntialiasingPasses.forEach(p => p.dispose());
    }
}
//# sourceMappingURL=PassComposer.js.map