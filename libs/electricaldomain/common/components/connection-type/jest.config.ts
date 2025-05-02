import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('electricaldomain/common/components/connection-type', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100,
    },
  },
});
