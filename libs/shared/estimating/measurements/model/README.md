# shared-estimating-measurements-model

This library defines models (types, enums, etc.) in either the `client` or the `server` folder.

The intent is that models defined in the `server` folder either:

- have an equivalent model defined on the server side,
  - for example `Measurement` directly relates to `MeasurementView` defined in the service.
- or, they are models that only change depending on what data we permanently store on the server.

Everything else goes into the `client` folder. The expectation is that a developer can modify these models only taking into consideration the code that makes use of them from within `mepworkspace`.
