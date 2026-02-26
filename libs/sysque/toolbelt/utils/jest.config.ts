import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('sysque/toolbelt/utils', {
  coverageThreshold: {
    global: {
      statements: 92,
      branches: 81,
      functions: 92,
      lines: 92,
    },
  },
});
