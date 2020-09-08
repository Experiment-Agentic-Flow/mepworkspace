import watchSettings from "../../config/rollup.config.watch";

const input = [
    './dist/esnext/TrimbimPlugin.js',
    './dist/esnext/Extras/ConnectIdentifier/ConnectIdentifier.js',
    './dist/esnext/Extras/Generator.js',
    './dist/esnext/Extras/HierarchySelection.js',
];

watchSettings.forEach(setting => setting.input = input);

export default watchSettings;
