# shared-hvac-standards-feature

This library contains the functionality needed for the end users to manage hvac standards and related data. It is intended to be used both in a standalone application (see the [CSUI app readme](../../../../../apps/csui/README.md)) and in Estimation MEP.

## Implementation

The main backend API service used is the [ShopDcs Service](https://bitbucket.trimble.tools/projects/HVAC/repos/shopdcsservice/browse/README.MD).

The 'entry' component is ShellComponent. All the functionality is guarded with a feature flag until the first release is made available to the customers.

The shop entity is not currently visible to the end user, it is managed internally. It is used by the ShopDcs API to 'group' the other entities.

This library uses and manages the hvac-standards state object through the [data-access library](../data-access/README.md). 

### Components

**Shell Component** - Its purpose is to initialize the shop entity and to enable navigation to the different functionalities available, like standards, materials and projects. 

![Current state of shared-hvac-standards-feature shell](src/lib/assets/images/shell.png)

**Materials Component** - Responsible for the materials UI; consists primarily of the materials tree view (which in practice is a flat list) on the left and the gauges grid on the right.

![Current state of shared-hvac-standards-feature materials](src/lib/assets/images/materials.png)

**MaterialDetails Component** - Primarily responsible for the behavior of the gauges grid.

![Current state of shared-hvac-standards-feature material-details](src/lib/assets/images/material-details.png)

**Standards Component** - Responsible for the standards UI; consists primarily of the standards tree view on the left and standard / pressure class settings on the right.

![Current state of shared-hvac-standards-feature stadards](src/lib/assets/images/standards.png)

**StandardProperties Component** - Shows up when a standard is created. It contains a card prompting the user to select a pressure class.

![Current state of shared-hvac-standards-feature stadard-properties](src/lib/assets/images/standard-properties.png)

**ManageDialog Component** - Used for editing the material name, standard name, pressure class name, adding a new standard, adding a new pressure class.

![Current state of shared-hvac-standards-feature manage-dialog - edit mode](src/lib/assets/images/manage-dialog-edit.png)

![Current state of shared-hvac-standards-feature manage-dialog - add mode](src/lib/assets/images/manage-dialog-add.png)

**CreatePopoverMenu Component** - Used for creating a new standard or pressure class. Activated from the Standard tree view toolbar.

![Current state of shared-hvac-standards-feature create popover menu](src/lib/assets/images/create-popover-menu.png)

**ImportDialog Component** - Used for importing a new project standard from a shop standards. Activated from the Standard tree view toolbar.

![Current state of shared-hvac-standards-feature import-dialog](src/lib/assets/images/import-dialog.png)

**PressureClasses Component** - Used for viewing the dimensions grid and toolbar together with the shape dropdown. Activated by clicking on a pressure class in the standards tree view.

![Current state of shared-hvac-standards-feature pressure-classes](src/lib/assets/images/pressure-classes.png)

**Dimensions Component** - Used for viewing the dimensions grid and toolbar. Activated by clicking on a pressure class in the standards tree view.

![Current state of shared-hvac-standards-feature dimensions](src/lib/assets/images/dimensions.png)

**Dimension Panel** - Used for adding a new dimension. Activated by clicking on a the add button in the dimensions grid toolabr.

![Current state of shared-hvac-standards-feature dimension-panel](src/lib/assets/images/dimension-panel.png)

**Project Component** - Shows the list of Trimble Connect projects to which the current user has access. Activated by clicking on the projects card in the shell component.

![Current state of shared-hvac-standards-feature projects](src/lib/assets/images/projects.png)

**UnderConstruction Component** - Shown to any user that does not have the `CSUI_ShowSiteUnderConstruction` feature flag.

![Current state of shared-hvac-standards-feature under-construction](src/lib/assets/images/under-construction.png)
