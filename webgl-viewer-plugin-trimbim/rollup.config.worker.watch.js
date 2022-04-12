import { handleWarnings } from "../../config/rollup.config.common";
import sourcemaps from "rollup-plugin-sourcemaps";
import nodeResolve from '@rollup/plugin-node-resolve';
import { aliasPlugin } from "./rollup.config.worker.build";
import commonjs from "@rollup/plugin-commonjs";

export default [{
		input: './dist/esnext/GeometryEngine/TrimbimWorker.js',
		onwarn: handleWarnings,
        plugins: [aliasPlugin, nodeResolve(), commonjs(), sourcemaps()],
		output: {
			file: 'dist/workers/TrimbimWorker.js',
			format: 'iife',
            name: "Worker",
			sourcemap: true
        },
    }
]
