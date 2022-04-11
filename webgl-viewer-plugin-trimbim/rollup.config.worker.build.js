import {
	buildConfigPlugins,
	handleWarnings,
} from "../../config/rollup.config.common";
import alias from "@rollup/plugin-alias";

// Replace three imports with ThreeMath.ts to prevent worker to include the whole threejs library
export const aliasPlugin = alias({
    entries: [{
        find: /^three$/,
        replacement: "@technology/webgl-viewer/dist/esnext/Helpers/three-math"
    }]
});

buildConfigPlugins.unshift(aliasPlugin);

export default [{
    input: ['./dist/esnext/GeometryEngine/TrimbimWorker.js'],
    onwarn: handleWarnings,
    plugins: buildConfigPlugins,
    output: {
        dir: 'dist/workers',
        format: 'iife',
        name: "Worker",
        sourcemap: true
    },
}]
