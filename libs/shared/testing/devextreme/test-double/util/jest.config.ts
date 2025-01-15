import jestConfigBuilder from '../../../../../../jest.config-builder';

export default module.exports = jestConfigBuilder('shared/testing/devextreme/test-double/util', {

  //ignore all the classes in the test-double folder
  coveragePathIgnorePatterns: ['libs/shared/testing/devextreme/test-double/util/src/lib/doubles'],
  
});