# shared-user-interface-xng-breadcrumb

This library was generated with [Nx](https://nx.dev).

## Running unit tests

Run `nx test shared-user-interface-xng-breadcrumb` to execute the unit tests.

This lib was created for the xng-breadcrumb module, from https://github.com/udayvunnam/xng-breadcrumb.
It's used in layout.component.html
This module has a MIT licence:

MIT License

Copyright (c) 2019 Uday Vunnam

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

Author name: Uday Vunnam

Steps to use xng-breadcrumb:

1. In the module, where the routes are defined, for each route add to the data an object called "breadcrumb". This object may contain:
- "skip: true" -> if you don't want to see the breadcrumb on that route
- "label: (breadcrumb, activatedRouteSnapshot) => {
    return activatedRouteSnapshot.data.breadcrumbData;
  }" -> if you want to see the breadcrumb on that route; In addition to this, you will have to add to the resolve object "breadcrumbData: YourResolver". In "YourResolver" you have create a list of breadcrumbs. For each breadcrumb, you can define :
    - name = the value displayed in the UI
    - path = the url you will be redirected to when you click on the breadcrumb
    - routeTranslationKey = contains the translationKey, if the value displayed in the UI needs to be translated

2. Add "<xng-breadcrumb>" in the html which is rendered first. Add a "<ng-container \*xngBreadcrumbItem="let breadcrumb">" inside the "<xng-breadcrumb>". This will take the breadcrumb label from the route. There is a template that will be used in all applications that will use the breadcrumb component. This is called XngBreadcrumbTemplateComponent and is found in libs/shared/navigation/feature/src/lib/components/xng-breadcrumb-template.
