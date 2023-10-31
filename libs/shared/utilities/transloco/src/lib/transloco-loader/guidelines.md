# Extract localisation into separate per module JSon files

## Objectives

The purpose of this document is to provide guidelines on how we can move translations from an app to a dedicated library and highlight any considerations that need to be taken when doing so.

## Moving translations to dedicated lib

1. Remove translation string from the app’s asset folder and move to the `<lib-name>`/src/lib/assets/i18n folder instead

![move localisations to lib ](/libs/shared/legacy/util/src/lib/transloco/assets/localisation1.png)
![move localisations to lib ](/libs/shared/legacy/util/src/lib/transloco/assets/localisation2.png)

2. Create a feature scope by defining a featureScopeName, a featureTranslationImporter and a featureScopeFactory(uses translocoScopeFactoryProvider from shared-utilities-transloco) within transloco.scope.ts at the same level as libraries module.ts

![move localisations to lib ](/libs/shared/legacy/util/src/lib/transloco/assets/localisation3.png)

3. Configure the module to make use of the feature scope factory

![move localisations to lib ](/libs/shared/legacy/util/src/lib/transloco/assets/localisation4.png)

- Above steps were based on transloco inline loader docs:
  https://ngneat.github.io/transloco/docs/inline-loaders/
  https://github.com/NetanelBasal/transloco-with-nx-libs

- After all above steps run npm start or ng serve.

![move localisations to lib ](/libs/shared/legacy/util/src/lib/transloco/assets/localisation5.png)

- From the above screenshot, see there is some no. of js file chunk generated. Those are each library translation file content.

![move localisations to lib ](/libs/shared/legacy/util/src/lib/transloco/assets/localisation6.png)

- As the above screenshot shows, translations are from library translation files.
- As said above there are js files created for each file. From that translation string taken and shown on the screen. See the below screenshot.

![move localisations to lib ](/libs/shared/legacy/util/src/lib/transloco/assets/localisation7.png)

## Overriding library translations from app

- Purpose of extract localisation is that each library has their own dedicated translation. If some other app uses a library they dont worry about localisation. But in some scenarios if they want to override default library translation strings. The library module needs to provide mechanism by using static override below:

![move localisations to lib ](/libs/shared/legacy/util/src/lib/transloco/assets/localisation8.png)

- Now any application if they want to change any library translation strings. They can do as per following steps

![move localisations to lib ](/libs/shared/legacy/util/src/lib/transloco/assets/localisation9.png)
![move localisations to lib ](/libs/shared/legacy/util/src/lib/transloco/assets/localisation10.png)

- Here we will have a question. Why can't we use ModuleWithProviders to override translations. But we have a problem with the approach of ModuleWithProviders if we use the Lazy loading. In hcui we are going to use a lazy loading module and already we are using TermsOfService's Page.

![move localisations to lib ](/libs/shared/legacy/util/src/lib/transloco/assets/localisation11.png)
![move localisations to lib ](/libs/shared/legacy/util/src/lib/transloco/assets/localisation12.png)

- Other application give their override translation as below

![move localisations to lib ](/libs/shared/legacy/util/src/lib/transloco/assets/localisation13.png)

- For example, in hcui override content search noResultText and TermsOfService decline button UK translation strings

![move localisations to lib ](/libs/shared/legacy/util/src/lib/transloco/assets/localisation14.png)
![move localisations to lib ](/libs/shared/legacy/util/src/lib/transloco/assets/localisation15.png)

## Note

![move localisations to lib ](/libs/shared/legacy/util/src/lib/transloco/assets/localisation16.png)

- In the above screenshot you can see there is one property defined as “multi: true”. Purpose of this in each library is to provide scope name and scope loader to “TRANSLOCO_SCOPE”. But the application level will import many modules. As a result, providing scope name and scope loader multiple times for the same entity “TRANSLOCO_SCOPE”. If you wont give “multi: true” scope name and scope loader will work only for one module in application.

- I have faced some issues in the content search topaz provider. In that provider config we translated the column header by using the Transloco Service. That config is provided in root(hcui app). So the transloco service reference is also from the root level not from the particular feature module. So the conclusion is that if you want translation within the library. You should provide it in the feature library module itself. Like below

![move localisations to lib ](/libs/shared/legacy/util/src/lib/transloco/assets/localisation17.png)

### Notes

Ordinarily when accessing translations inside of a component via the template we make use of the transloco directive. This directive delays the rendering of the component until the translations for the scope are loaded and therefore accessing translations will be done safely.

When accessing directly within the component.ts we must ensure the translations are loaded ourselves. The transloco service "translate" is a synchronous function and assumes the translations are already loaded. To safely access the translations we must use the selectTranslate() function which provides an observable that contains the translation we want.

When accessing translations within a service we have some additional considerations. The service must be scoped at the component or module level when the translations live within a library that is also being lazily loaded. This is because a service injected in 'root' will be instantiated before the library module is loaded i.e before the translations for that library are available to be loaded.

The selectTranslate function will attempt to load the translation if they are not already loaded. In order to do so the translations must be available to try and load at the point of use, this would not be the case when a service is injected in 'root'. Therefore we must scope the service to either the module or component it is to be used.

Please see the following for more information on selectTranslate usage:

https://ngneat.github.io/transloco/docs/translation-api/#selecttranslate
