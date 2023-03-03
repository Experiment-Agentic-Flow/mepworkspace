# shared-hvac-specifications-feature

This library contains the functionality needed for the end users to manage hvac specifications and related data. It is intended to be used both in a standalone application (see the CSUI app) and in estimation MEP.

## Implementation

The main backend API service used is the HVACShopData service. This UI only uses a part of it.

The 'entry' component is ShellComponent. Its purpose is to initialize the shop entity and to enable navigation to the different functionalities available, like specifications and materials.

The shop entity is not currently visible to the end user, it is managed internally. It is used by the hvac shop data API to 'contain' the other entities.

This library uses and manages the hvac-specifications state object through the data-access library. 

## User Interface

Shell:

![Current state of shared-hvac-specifications-feature shell](src/lib/assets/images/shell.png)

Materials:

![Current state of shared-hvac-specifications-feature materials](src/lib/assets/images/materials.png)
