import buildSettings from "../../config/rollup.config.build";

const input = [
    './dist/esnext/TrimbimPlugin.js',
    './dist/esnext/Extras/ConnectIdentifier/ConnectIdentifier.js',
    './dist/esnext/Extras/Generator.js',
    './dist/esnext/Extras/HierarchySelection.js',
];

buildSettings.forEach(setting => setting.input = input);

export default buildSettings;
