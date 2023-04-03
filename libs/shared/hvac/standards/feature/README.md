# shared-hvac-standards-feature

This library contains the functionality needed for the end users to manage hvac standards and related data. It is intended to be used both in a standalone application (see the CSUI app) and in estimation MEP.

## Implementation

The main backend API service used is the HVACShopData service. This UI only uses a part of it.

The 'entry' component is ShellComponent. All the functionality is guarded with a feature flag until the first release will be made available to the customers.

The shop entity is not currently visible to the end user, it is managed internally. It is used by the hvac shop data API to 'contain' the other entities.

This library uses and manages the hvac-standards state object through the data-access library. 

### Components

**ShellComponent** - Its purpose is to initialize the shop entity and to enable navigation to the different functionalities available, like standards and materials. 

**MaterialsComponent** - Responsible for the materials UI, consists primarily of the materials tree view (which in practice is a flat list) on the left and the gauges grid on the right.

**MaterialDetailsComponent** - Primarily responsible for the behavior of the gauges grid.

**StandardsComponent** - Responsible for the standards UI, consists primarily of the standards tree view on the left and standard / pressure class settings ont he right.

**EditDialogComponent** - Used for editing the material and standard name.

**UnderConstructionComponent** - Used as the page that the user will be redirected to when he doesn't have active the correct feature flag for accessing the functionality.

## User Interface

Shell:

![Current state of shared-hvac-standards-feature shell](src/lib/assets/images/shell.png)

Materials:

![Current state of shared-hvac-standards-feature materials](src/lib/assets/images/materials.png)

Standards:

![Current state of shared-hvac-standards-feature stadards](src/lib/assets/images/standards.png)

Edit dialog:

![Current state of shared-hvac-standards-feature edit dialog](src/lib/assets/images/edit-dialog.png)

Under construction:

![Current state of shared-hvac-standards-feature under construction page](src/lib/assets/images/under-construction.png)