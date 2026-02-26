import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/platform/mep-chat-bot/data-access', {
  coverageThreshold: {
    global: {
      functions: 100,
      statements: 100,
      branches: 19,
      lines: 100,
    },
  },
});