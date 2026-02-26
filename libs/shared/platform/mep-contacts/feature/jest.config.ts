import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/platform/mep-contacts/feature', {
  coverageThreshold: {
    global: {
      functions: 88,
      statements: 96,
      branches: 19,
      lines: 96,
    }
  },
});
