# simple-controls

` !!! WORK IN PROGRESS !!! `

_TODO: Maybe these should be the "bs-controls"._

The concept behind the **simple-controls** is to create control components that are just simple wrappers around bootstrap html markup.  They provide no additional functionality, but simply act as a pass-through to the template.  These component controls should have a specific focus and no on/off options.  If you need an alternate behavior, create another component.  The template for a simple control should be usable as-is.  That means, you should be able to copy the template and past it directly into another template and have it work (with minimal binding changes).

- Having an angular component, allows for easy reuse and the ability to make changes to a common control, throughout the application, in a single place. 
- Having the template code work as-is allows for easy customization when alternate behavior from the simple control is required. 

_The one exception to the above is the CSS definitions.  Any CSS changes to a simple control should be specific to that control.  You should not change the bootstrap theme values to support a single control._