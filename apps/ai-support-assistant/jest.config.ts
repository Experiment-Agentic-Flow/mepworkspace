import jestConfigBuilder from '../../jest.config-builder.mts';

export default jestConfigBuilder('ai-support-assistant', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 91,
      functions: 100,
      lines: 100,
    },
  },
});
