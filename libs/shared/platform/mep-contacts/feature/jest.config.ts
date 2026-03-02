import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/platform/mep-contacts/feature', {
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 91,
      functions: 92,
      lines: 98,
    },
  },
});
