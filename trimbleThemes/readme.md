# CSS architecture

The new CSS architecture aims to promote reuse across applications. It contains the general style for components as specified in Figma design.

Link to: [Figma design - Trimble Estimation UI Guidance](https://www.figma.com/proto/o81B7FbRGhbm0zhvGgSbBo/Trimble-Estimation-Documentation?node-id=551%3A5830&scaling=min-zoom "Title").

That is to say, the applications in monorepo can reuse or override the style of these components. This is possible by using a general theme defined at the monorepo level and import it in the applications. 

## Structure

![image](/trimbleThemes/docs/assets/readme/trimbleThemeStructure.png "trimbleThemeStructure")

For the moment, the general theme file is placed inside the trimbleThemes/hcui folder, as this style is used only in the hcui application. In the future, if another application in the monorepo wants to share styling, the entire structure can be moved out of hcui into a shared or common folder.

![image](/trimbleThemes/docs/assets/readme/trimbleThemeStructureVSCode.png "trimbleThemeStructureVSCode")

## Implementation

The files containing code inside this structure are, at the time of writing, **trimble-icons.scss** and **theme.scss** and they are used to style the takeoff-toolbar component from hcui. Inside **trimble-icons.scss**, the style of trimble icons is defined as specified in Figma design: ***figma > foundation > icons***.

### Trimble icons file

In the hcui application, generally, the icons are displayed using an <code> \<i></code> element contained inside an anchor or button. The following <code>@mixin</code> can be used on wrappers over the icon.

![image](/trimbleThemes/docs/assets/readme/wrapperMixin.png "wrapperMixin")

Firstly, the default style of a trimble icon was defined and after that it was added code specific to every state a wrapper can have: active, hover, disabled and focus.

There is also a parameterized SCSS <code>@mixin</code> used to style the icons that are not defined in the trimble icons library. The <code>svg-icon</code> component is used to display these icons. The following parameterized <code>@mixin</code> applies the required color on it as it is done on the <code>\<i></code> element.

![image](/trimbleThemes/docs/assets/readme/parameterizedMixin.png "wrapperMixin")

### Theme file

The **theme.scss** file is used to encapsulate the general theme described above, so that the other applications can use it by importing this theme file in a theme file defined at the application level. These are the imports in the global theme file: 

<code>
@import '../../trimbleStyles/colors.scss';</br>
@import './core/trimble-icons.scss';
</code>

For the moment, the colors are imported from trimbleStyles folder, but in the future, it is desirable to move all the code for colors from there to ***trimbleThemes/hcui/core/colors.scss***.

## Use of global theme in HCUI application

At the application level, a new **theme.scss** file is created inside ***src/styles***. Here, the global theme file is imported as follows:

<code>
@import '../../../../trimbleThemes/hcui/theme.scss';
</code>

After that, this newly created file can be imported in the components of the hcui application, as it is done for the takeoff-toolbar component:

<code>
@import 'theme.scss';
</code>

This simple import can be done because the ***apps/hcui/src/styles*** path is included in **angular.json** file in **stylePreprocessorOptions**. That is to say, the files inside the styles folder can be imported in components using intermediary SCSS files in ***apps/hcui/src/styles***, as presented above.

<code>
"stylePreprocessorOptions": {</br>
  "includePaths": ["apps/hcui/src/styles"]</br>
}
</code>

Once the application level theme file is imported in the SCSS file of the takeoff-toolbar component, its content can be used for styling. Inside this component, the **trimble-icon-wrapper** mixin is included and then used to style the anchor containing the trimble icons, as follows:

**takeoff-toolbar.component.scss**

![image](/trimbleThemes/docs/assets/readme/trimbleIconAnchorClass.png "trimbleIconAnchorClass")

**takeoff-toolbar.component.scss**

![image](/trimbleThemes/docs/assets/readme/toolbarAnchor.png "toolbarAnchor")

The result of applying these styles can be seen in the picture below:

![image](/trimbleThemes/docs/assets/readme/toolbar.png "toolbar")




 
