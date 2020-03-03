# mepworkspace

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) using [Nrwl Nx](https://nrwl.io/nx).

## Nrwl Extensions for Angular (Nx)

<a href="https://nrwl.io/nx"><img src="https://preview.ibb.co/mW6sdw/nx_logo.png"></a>

Nx is an open source toolkit for enterprise Angular applications.

Nx is designed to help you create and build enterprise grade Angular applications. It provides an opinionated approach to application project structure and patterns.

## Quick Start & Documentation

[Watch a 5-minute video on how to get started with Nx.](http://nrwl.io/nx)

## Generate your first application

Run `ng generate app myapp` to generate an application. When using Nx, you can create multiple applications and libraries in the same CLI workspace. Read more [here](http://nrwl.io/nx).

## Development server

Run `ng serve --project=myapp` for a dev server. Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name --project=myapp` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build --project=myapp` to build the project. The build artifacts will be stored in the `dist/` directory. Use the `--prod` flag for a production build.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via [Protractor](http://www.protractortest.org/).
Before running the tests make sure you are serving the app via `ng serve`.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI README](https://github.com/angular/angular-cli/blob/master/README.md).

## Generate a new library
Libraries, which are simply a collection of related files that perform a certain task, help in developing in a modular way.

Run `ng g @nrwl/angular:lib my-lib` to generate a library.

The message `In which directory should the library be generated?` will appear.

Leave this blank to create the library in a folder with the name of the library under the libs folder

Press return, The message: `Which stylesheet format would you like to use?` will appear:
Choose SASS(.scss) by using the down arrow key. 

Press enter to create the library.

## Generate a new library With Routing

Run `ng g @nrwl/angular:lib my-lib --routing` to generate a library with router configuration.

The message `In which directory should the library be generated?` will appear.

Leave this blank to create the library in a folder with the name of the library under the libs folder

Press return, The message: `Which stylesheet format would you like to use?` will appear:
Choose SASS(.scss) by using the down arrow key. 

Press enter to create the library.

## Generate a new library With Routing and lazy loading

Run `ng g @nrwl/angular:lib my-lib --lazy --routing` to create lazy-loaded libraries 
it will also add RouterModule.forChild and a simple array of routes when set to false.

The message `In which directory should the library be generated?` will appear.

Leave this blank to create the library in a folder with the name of the library under the libs folder

Press return, The message: `Which stylesheet format would you like to use?` will appear:
Choose SASS(.scss) by using the down arrow key. 

Press enter to create the library.

## Types Of Libraries
There are many different types of libraries in a workspace. In order to maintain a certain sense of order, NX recommend having only the below four (4) types of libraries:

`Feature libraries:` Developers should consider feature libraries as libraries that implement smart UI (with injected services) for specific business use cases or pages in an application.

`UI libraries:` A UI library contains only presentational components.

`Data-access libraries:` A data-access library contains services and utilities for interacting with a back-end system. It also includes all the code related to State management.
An example of this is libs/data-access-content-data

`Utility libraries:` A utility library contains common utilities and services used by many libraries and applications.

## Smart Vs. Presentational Components
There are two types of components when we build applications via a uni-directional data flow: those that can communicate with the rest of the application by receiving and sending data (known as "smart" components), and those that only receive data (known as "presentational" or "dumb" components).

Smart Components
Smart components These components manage or delegate business logic and use DI to inject services. They are able to send out updates to the rest of the application by dispatching actions. They have child instances of presentational components: the smart components pipe data to the child presentational components and respond to events emitted by the child components to then handle as needed by the application.

Presentational (dumb) Components
Presentational components These components have very little or no business logic. They only rely on Inputs and Outputs to communicate with the outside world. Their only purpose is to render data and to accept user input - but not to process the input. Rather, these components emit events via Outputs to parent components which know how to handle them.

They are highly reusable and are the easiest to test and may be fully generic/domain-agnostic (e.g,. data-table) or have a domain-context (e.g, log-book-table).

Feature libraries contain smart components and ui libraries contain presentational components.

