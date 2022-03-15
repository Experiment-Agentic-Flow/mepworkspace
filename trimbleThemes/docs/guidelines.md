# CSS guidelines

We have been seeing a number of bugs caused by "CSS pollution", this happens when we try to override CSS styles in a specific component, but the overrides are done incorrectly and cause other components to receive those same styles. 

There are also cases where developers are using override syntax where it's unnecessary, and other CSS concerns as well. 

Here are some guidelines to consider during CSS development

## CSS Overrides

1. **Don't do it!** By now in the vast majority of cases local style overrides should not be needed - we should have in Trimble Themes all the styles for most common components. If the style in Trimble Themes does not match the style you are being asked to set then please query with UX why they are not using the standard. If there is any doubt please post in the MEP Honeycomb channel for advice.

####

2. **Do not bring styles in from the TrimbleStyles folder** - this is obsolete and should no longer be used - we still have to keep it for compatibility with components which are part of the old v1 takeoff workflow. If you are code reviewing please pay special attention to this as at some point we want to retire this completely.

####

3. If you really have a good reason to override styles in a 3rd party lib, such as dev extreme or ng-select, you should use *::ng-deep* as part of a CSS selector. **However, you must also begin your selector with *:host* pseudo-selector**. If you do not, the *::ng-deep* will make the style into a global style. **This is the main cause of CSS pollution** and should be avoided at all costs.

####

4. If you absolutely must use *::ng-deep* without *:host* (eg, for something higher up in the dom tree that *:host* would prevent), you should use very specific criteria including a descriptive DOM id as part of that selector. Be careful and test thoroughly if you do this. 
See the *[Examples](#Examples)* section for examples of scenarios where using *::ng-deep* without *:host* may be avoided.
> Please also consider if you can use an event such as onContentReady on a dxPopup to change styles on a per popup basis - see for [example](https://supportcenter.devexpress.com/ticket/details/t753721/popup-how-to-set-the-popup-s-content-paddings)


## General CSS Guidelines

1. If you are just applying styles to normal DOM elements in your component (such as `<div>` and `<span>`), you should not need to use *:host* or *::ng-deep*. By default, the angular view encapsulation should prevent any collisions or pollution from happening. 
Simply use descriptive id's and classes for your elements.
   
####

2. For unique, single-use DOM elements, use id's on them. Give them a descriptive name and use **camelCase**, eg, *#myComponentFormCancelBtn*

####

3. For DOM elements that will be reused, use classes on them. Give them a descriptive name and use **kebab-case**, eg, *.my-component-input-container*

####

4. Refrain from using **!important** on style declarations, this is generally considered bad practice and should be used sparingly if at all


## Examples

### Styling a dx-popup

A dx-popup renders itself outside of where it is placed in the Angular component html; it renders itself in a dx overlay wrapper that's a child of body. As such, component css rules don't apply to it without *::ng-deep*, and using *:host* will not work as the runtime dx-popup isn't actually a child of the component.

In this case, one way to avoid using a css rule with *::ng-deep* without *:host* is to make use of the *onContentReady* output of dx-popup components. *onContentReady* provides a reference to the runtime dx-popup element.

See [example](https://bitbucket.trimble.tools/projects/mp/repos/mepworkspace/commits/81822dccb9b7ef87e50143ce2b89f1813d516326#libs/shared/annotations/feature/src/lib/containers/drawings-canvas-base/drawings-canvas-base.component.ts)

### Styling a component nested in a dx-popup

Styling nested components requires *:host* *::ng-deep*. Unfortunately, with the behavior of dx-popup being that it renders itself outside of where it is placed in the Angular component html, *:host* will not apply for the content of a dx-popup.

In this case, one way to avoid using a css rule with *::ng-deep* without *:host* is to create an additional component for the content of the popup (rather than having the dx-popup and its contents as part of a single component). Like this, any components nested inside that additional component will have *:host* *::ng-deep* rules from the additional component applied to them.

See example: mep-autocount-search-result is used as the content of a dx-popup [here](https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse/libs/shared/annotations/feature/src/lib/containers/drawings-canvas-base/drawings-canvas-base.component.html?at=refs%2Ftags%2Fhcui%2Fprod%2F8.0.81#119)
and defines overrides for a nested dx-slider [here](https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse/libs/shared/autocount/feature/src/lib/components/autocount-search-result/autocount-search-result.component.scss?at=refs%2Ftags%2Fhcui%2Fprod%2F8.0.81#33)

### Ng-select in a dx-popup

When using an ng-select within a dx-popup, the dropdown is not scrollable because the dx overlay prevents scrolling. **One way in which this has been solved** is to set `appendTo="body"` to the ng-select and then set a z-index to .ng-dropdown-panel to a value higher than that of .dx-overlay-wrapper. This solution would require an *::ng-deep* rule where *:host* does not apply (because the dropdown is appended to the body, and it is not a child of the component being styled). A more specific selector can be set using a class set to the ng-select.

See [example](https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/pull-requests/4863/overview?commentId=716665)