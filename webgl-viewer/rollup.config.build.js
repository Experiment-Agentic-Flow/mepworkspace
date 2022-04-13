import buildSettings from "../../config/rollup.config.build";
import { isThreeModule } from "../../config/rollup.config.common";

export const input = [
	'./dist/esnext/index.js',
	'./dist/esnext/Examples/ContextMenu.js'
];

const isThreeModuleOrSources = module => isThreeModule(module) ||
	// threejs src imports, imported by webgl-viewer/src/Rendering/WebGLRenderer -> three/src/* -> *
	/three\/src\//.test(module) && !/three\/src\/renderers\//.test(module) &&
	!/three\/src\/utils/.test(module) && !/three\/src\/math\/MathUtils/.test(module);

buildSettings.forEach(setting => {
	setting.input = input;
	setting.external = isThreeModuleOrSources;
});

export default buildSettings;
