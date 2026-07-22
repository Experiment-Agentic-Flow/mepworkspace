# shared/estimating/annotations/model

This library includes models (types, enums, etc.) defined in either the `client` or the `server` folder.

The intent is that models defined in the `server` folder either:

- have an equivalent model defined on the server side,
  - for example `AnnotationGroup` directly relates to `AnnotationDomain` defined in the service.
- or, they are models that only change depending on what data we permanently store on the server.
  - for example the `AnnotationGroupType` enum defines values for group type that are already stored on the server (we cannot simply change the values, because we will no longer correctly handle existing data).

Everything else goes into the `client` folder. The expectation is that a developer can modify these models only taking into consideration the code that makes use of them from within `mepworkspace`.

Models defined in the `legacy` folder are deprecated (should be removed in the future).
