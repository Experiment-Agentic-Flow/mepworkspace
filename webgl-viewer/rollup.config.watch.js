import watchSettings from "../../config/rollup.config.watch";

const input = [
    './dist/esnext/Viewer/WebglViewer.js',
    './dist/esnext/Examples/ContextMenu.js'
];

watchSettings.forEach(setting => setting.input = input);

export default watchSettings;
