import {
	minifySetup,
	filterWarnings,
} from "../../config/rollup.config.common";
import sourcemaps from "rollup-plugin-sourcemaps";

export default [{
    input: './dist/esnext/GeometryEngine/ThreadWorker.js',
    onwarn: filterWarnings,
    plugins: [...minifySetup, sourcemaps()],
    output: {
        file: 'dist/workers/threadworker.min.js',
        format: 'iife',
        name: "Worker",
        sourcemap: true
    },
}]
