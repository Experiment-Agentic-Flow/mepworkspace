import buildSettings from "../../config/rollup.config.build";

export const input = [
    './dist/esnext/index.js',
    './dist/esnext/Extras/ConnectIdentifier/ConnectIdentifier.js',
    './dist/esnext/Extras/Generator/Generator.js',
    './dist/esnext/Extras/HierarchySelection.js',
];

buildSettings.forEach(setting => setting.input = input);

export default buildSettings;
