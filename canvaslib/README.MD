# MEP.Canvas

MEP.Canvas is a javascript library for next gen estimating canvas rendering.  It uses fabric.js under the hood to render objects for use in the canvas and takeoff component library in the MEP monorepo.  For now the MEP.Canvas is concatenated into a single file.

## Installation

To build the canvas library file, ensure you are in the "canvaslib" folder and run "npm run build" from the command line. Note you may need to run "npm ci" first if you have never built this before.

## Usage

To use the library in the monorepo create a command object that executes a simple command against what's defined in the canvas.manager.js file. The public API is located at line 304. See the tools service in the monorepo canvas lib for more information.

## Contributing
Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

Contact William_Thomas@trimble.com for more information.
