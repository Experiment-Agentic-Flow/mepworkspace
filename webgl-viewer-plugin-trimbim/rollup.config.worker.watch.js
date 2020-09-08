import { filterWarnings } from "../../config/rollup.config.common";
import sourcemaps from "rollup-plugin-sourcemaps";
import resolve from '@rollup/plugin-node-resolve';

export default [{
		input: './dist/esnext/GeometryEngine/ThreadWorker.js',
		onwarn: filterWarnings,
        plugins: [resolve(), sourcemaps()],
		output: {
			file: 'dist/workers/threadworker.min.js',
			format: 'iife',
            name: "Worker",
			sourcemap: true
        },
    }
]
