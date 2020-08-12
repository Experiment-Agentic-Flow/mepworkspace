import buildSettings from "../../config/rollup.config.build";

const input = [
	'./dist/esnext/Viewer/WebglViewer.js',
	'./dist/esnext/Examples/ContextMenu.js'
];

buildSettings.forEach(setting => setting.input = input);

export default buildSettings;
