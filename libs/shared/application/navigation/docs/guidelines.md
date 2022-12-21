## General Information
The purpose of this library is to provide shared Navigation (layout, topbar, leftbar) for applications.

#### Location: 
You can find the navigation library at `/libs/shared/application/navigation `

### Steps to implement Navigation in an application

The LayoutComponent includes both top and left navigation. Once you use this component, you have access to all navigation options. 

As you will see below, you will need to make some configuration files. The configurations, based on environment properties added in your app, will be injected and used in the shared navigation components.

In the shared Navigation library a StateService interface was implemented, with properties that depend on the general state of the application. You have to implement a specific Navigation State Service in your app, in which you can customize specific menu options.

It is necessary that you add necessary images for your menu options and update your language files with what is needed for the navigation bars.

###### In the shared navigation model:

Each application has a specific MenuType file. This file contains an enum that allows you to define constants related to all the navigation scenarios in your app.  Add your menu type in *menu-type.ts* as you can see below
![image](/libs/shared/application/navigation/docs/assets/guidelines/shared-navigation-changes.png)

###### In your application:
-	Include  `<mep-layout>` in the html file of your application
-	Make the necessary changes in *app.module.ts*
•	import SharedApplicationNavigationFeatureModule, SharedApplicationNavigationDataAccessModule
•	implement *navigation-state.service.ts* and import it together with NAVIGATION_STATE_SERVICE and StateService from the shared library and define a provider object NAVIGATION_STATE_SERVICE as below
![image](/libs/shared/application/navigation/docs/assets/guidelines/provider-object.png)
The navigation state service class is where you should set the menu options like for example:
![image](/libs/shared/application/navigation/docs/assets/guidelines/menu-options.png)

•	add *navigation.config.ts* to your module configs. In this file, the *isDevelopment* property is set based on the environment variable *type*. 
•	add the *gainsight.config.ts* file to your module configs. This contains all configurations related to Gainsight. Import GainsightModule in *app.module.ts*
•	use both *gainsightConfig* and *navigationConfig* in *app.module.ts*:
![image](/libs/shared/application/navigation/docs/assets/guidelines/configs.png)

-	for *navigation.config.ts* and *gainsight.config.ts* you need to define *type* and *aptrinsicKey* properties in all the environments files and *ienvironment*
-	create a *menu-definition.ts* file with all the menu definitions necessary for the left navigation
![image](/libs/shared/application/navigation/docs/assets/guidelines/menu-definition.png)
-	create configuration files for each navigation scenario, for example *menu-home-config.ts* and *menu-projects-config.ts* corresponding to each menu type constant. In each of them, an `Observable<MenuOptions>` will be composed
-	create a *menu-config-factory.ts* in which dedicated menu options will be retrieved for each menu type. This is used in the Navigation State Service specific for your aplication.
![image](/libs/shared/application/navigation/docs/assets/guidelines/menu-config-factory.png)
-	customize in *app-routing.module.ts* the data object for each relevant path
![image](/libs/shared/application/navigation/docs/assets/guidelines/routing.png)
- add images, language keys

Implementation example: [Implementation of shared navigation in sxui app](https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/pull-requests/5883/overview)

#### User Settings Menu

The top navigation menu also includes the user settings menu dropdown. The menu items are customizable per each app.

![image](/libs/shared/application/navigation/docs/assets/guidelines/user-settings-menu.png)

In order to populate this section, you will need to call navigationFacade.setUserSettings, preferably on app initialization. This method accepts an array of UserSetting {id, link (to navigate on click), description, isVisible}

# shared-navigation-feature

This library was generated with [Nx](https://nx.dev).

## Running unit tests

Run `nx test shared-application-navigation-feature` to execute the unit tests.

