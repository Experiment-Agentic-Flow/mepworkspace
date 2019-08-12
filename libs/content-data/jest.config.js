module.exports = {
  name: 'content-data',
  preset: '../../jest.config.js',
  coverageDirectory: '../../coverage/libs/content-data',
  snapshotSerializers: [
    'jest-preset-angular/AngularSnapshotSerializer.js',
    'jest-preset-angular/HTMLCommentSerializer.js'
  ]
};
