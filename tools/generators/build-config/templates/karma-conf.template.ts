export const getKarmaConf = (projectPath: string) => {
  const projectPaths = projectPath.split('/');
  return `const getBaseKarmaConfig = require('${'../'.repeat(projectPaths.length)}karma.conf');

    module.exports = function(config) {
        const baseConfig = getBaseKarmaConfig('${projectPaths.slice(1).join('/')}');
        config.set({
        ...baseConfig,
        coverageReporter: {
            ...baseConfig.coverageReporter,
            check: {
            emitWarning: false,
            global: {
                statements: 100,
                branches: 100,
                functions: 100,
                lines: 100
            }
            }
        }
        });
    };`;
};
