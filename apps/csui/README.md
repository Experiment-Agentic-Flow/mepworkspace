# Construction Standards UI

The development of this application is currently on hold, in maintenance mode. It is finalized at the first stage, but it is not yet released to the customers because of shifting priorities.

The purpose of this application is to become the place where users can define their construction fabrication (and maybe more) MEP standards. It will start with HVAC fabrication standards.

# Overview

At this stage, the application focuses on the HVAC domain. The HVAC functionality is implemented in 'collaboration' with the [ShopDcs backend microservice](https://bitbucket.trimble.tools/projects/HVAC/repos/shopdcsservice/browse/README.MD).

## Concepts and glossary of terms

The main terms are explained below and are also elaborated in [DataHub](https://datahub.mepdevops.com/glossaryNode/urn:li:glossaryNode:f89c1c9a-c45d-4847-9090-ba5412bc0abb/Contents?is_lineage_mode=false)
1. **Shop** - It represents a real life shop where ducts and and fittings are fabricated. One company can own (or collaborate) with multiple shops. At the moment the concept of multiple shops is not shown to the user, so a default shop is automatically created the first time a user from one company visits the app. This is done by obtaining the list of shops for a customerId and if the default shop is not present, create it.
2. **Material** - It represents the material from which a duct or fitting is fabricated. Different materials are used in different scenarios.
3. **Gauge** - It represents a material thickness. Different gauges have different weights and prices.
4. **Standard** - It represents the norm according to which the ducts and fittings are fabricated. E.g. Which gauges to use for different types of pressures.
5. **Project** - It represents an actual building or construction project for which the shop will fabricate ducts and fittings. Different projects have different constraints and requirments, leading to the need to adjust the standards accordingly. Because of this, the standards come in two categories:
    1. **Shop (company) standards**, which are project independent.
    2. **Project standards**, which are project specific and are usually customizations of a shop standards.
6. **Template data and default Trimble Shop** - When a new shop is created, it already comes prepopulated with a default list of materials and shop standards.

## 

# Demo 

## 2023.Q4

[![2023.Q1](/apps/ctui/assets/2023.q1-demo.png)](https://drive.google.com/file/d/1Qw9ZYOoEhVEERiOYWOWS6GQlrxTp-kR3/view?usp=share_link)

# Architecture

The source code was designed to be usable as a standalone application (csui) or integrated in other products (e.g. hcui). That's why as much code and logic as possible is actually located in the [shared hvac folder](../../libs/shared/hvac/).

Besides the core platform services (authentication, authorization, licensing, feature flags, app settings etc) the code interacts with [Extended Projects Service](https://bitbucket.trimble.tools/projects/MP/repos/extendedprojectsservice/browse/README.md) for the project management feature and with [ShopDcs Service](https://bitbucket.trimble.tools/projects/HVAC/repos/shopdcsservice/browse/README.MD) for the HVAC features.

# Code owners

See [CODEOWNERS](../../CODEOWNERS)