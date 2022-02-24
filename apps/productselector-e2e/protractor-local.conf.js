// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

const { SpecReporter } = require('jasmine-spec-reporter');

const defaultConfig = {
    allScriptsTimeout: 30000,
    SELENIUM_PROMISE_MANAGER: false,
    specs: ['./src/**/*.e2e-spec.ts'],
    capabilities: {
      browserName: 'chrome',
      chromeOptions: {
        args: ['--no-sandbox', '--headless', '--disable-gpu', '--disable-dev-shm-using', '--remote-debugging-port=9222', '--disable-setuid-sandbox']
        }
    },
    directConnect: true,
    baseUrl: 'http://localhost:4200/',
    framework: 'jasmine',
    jasmineNodeOpts: {
      showColors: true,
      defaultTimeoutInterval: 30000,
      print: function () {},
    },
    onPrepare() {
      require('ts-node').register({
        project: require('path').join(__dirname, './tsconfig.e2e.json'),
      });
      jasmine.getEnv().addReporter(new SpecReporter({ spec: { displayStacktrace: true } }));
    },
}

let localConfig = {
  allScriptsTimeout: 200000,
  jasmineNodeOpts: {
    defaultTimeoutInterval: 100000,
  },
  params: {
    credentials: {
      username: 'taftester1+MEP1@trimbleautomation.com',
      password: 'hCFKjb0UyFevizjzVxQc661IgmhIlUIw',
      url: 'https://dev-services.trimbleplatform.ninja/',
    },
  },
};

exports.config = Object.assign(defaultConfig, localConfig);
