import { esbuildPlugin } from '@web/dev-server-esbuild';
export default {
  nodeResolve:{
    exportConditions: ['development'],
  },
  rootDir: '.',
  presets: ["@babel/preset-env", "@babel/preset-react"],
  plugins: [esbuildPlugin({ ts: true }), ["@babel/plugin-proposal-decorators", { "legacy": true }]],
  nodeResolve: true,
  preserveSymlinks: true,
  testFramework: {
    type: 'jest',
  },
  // // plugins: [
  // //   // Add any necessary plugins for your setup
  // // ],
  // // coverageConfig: {
  // //   report: true,
  // //   exclude: ['node_modules', '**/*.spec.ts'],
  // // },
  // // in a monorepo you need to set set the root dir to resolve modules
  // concurrency: 10,
  // nodeResolve: true,
  // watch: true,
  // in a monorepo you need to set set the root dir to resolve modules
  groups: [
    {
      name: 'app1',
      // this file should be added 
      files: 'libs/shared/hvac/standards/data-access/src/**/dummy.spec.ts',
      plugins: [esbuildPlugin({ ts: true }), ["@babel/plugin-proposal-decorators", { version: "2023-05" }],],
    },

    // Add more groups as needed for your projects
  ],
};
