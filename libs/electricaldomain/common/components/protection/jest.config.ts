import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('electricaldomain/common/components/protection', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100,
    },
  },
});