# Trimble Connect Embed API

Trimble Connect Embed API is a simple library to help integrators integrate the Trimble Connect application as an embeddable component into their application for use.

### Installation

TC Embed API requires [Node.js](https://nodejs.org/) v4+ to run.

Install the dependencies and start the server.

```sh
$ cd <application-name>
$ npm install @twebcomponents/tc-emb-api --save
$ npm start
```

To install tc-emb-api the developer has to be a registered Trimble user. And a private npmrc file is required to download the package.

```sh
$ curl -u<YOUR_EMAIL>:<YOUR_KEY> "https://artifactory.trimble.tools/artifactory/api/npm/trimble-web-components-npm/auth/twebcomponents" > .npmrc
```

The Documentation is always avaialable in the [link](https://components.connect.trimble.com/tc-embed-api/docs/index.html). Kindly refer to the documentation on how to install