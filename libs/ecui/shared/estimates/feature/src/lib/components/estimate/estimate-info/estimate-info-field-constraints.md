# EstimateInfoData — Field Constraints Report

Source: [estimate-info-data.ts](./estimate-info-data.ts)

This report lists every editable field configured by `EstimateInfoData` (the fields rendered in the **Estimate** and **Client** tabs of the Estimate Info panel), together with its type and validation constraints.

## Where the constraints come from

| Constant | Value | Defined in |
| --- | --- | --- |
| `EstimateInfo.constraints.small` | minLength `0`, maxLength `50` | [estimate.ts](../../../data/estimate.ts) |
| `EstimateInfo.constraints.medium` | minLength `0`, maxLength `100` | [estimate.ts](../../../data/estimate.ts) |
| `EstimateInfo.constraints.large` | minLength `0`, maxLength `300` | [estimate.ts](../../../data/estimate.ts) |
| `UnitWithCode.constraints.code` | minLength `1`, maxLength `15` | `UnitDto.constraints.code` (unit-dto.ts) |

> Note: although the underlying unit `code` constraint has a minLength of `1`, the `jobUnit` field in this class is wired with `minTextLength: 0`, so an empty unit is allowed.

## Character-level rules (from `TextInputLogicMode` + `TextInputValidator`)

- **Text** (`TextInputLogicMode.Text`) — default for all client text fields. On blur the value must be **control-character-free**: it must match `^[^\x7F\x00-\x1F]*$` (no ASCII control chars `0x00–0x1F` and no `0x7F`/DEL). All printable characters, including spaces and special/Unicode characters, are allowed. Min/max length enforced only when the field is non-empty.
- **EmailAddress** (`TextInputLogicMode.EmailAddress`) — used by `emailAddress`. Must pass the browser's native HTML5 `<input type="email">` validity check (standard `local@domain` format). Empty is allowed. Length limits still apply.
- **FloatingPoint** (`TextInputLogicMode.FloatingPoint`) — used by `jobSize`. Numeric floating-point value; non-numeric input is rejected (`fieldMustBeNumeric`). Length rules do not apply to numeric fields.
- **ComboBox** — value must be one of a fixed list of ids (see per-field lists below); free text is not accepted.
- **DateTimePicker** — value is a date/time; additional cross-field validators apply (see below).

Length validation applies only to `Text` / `EmailAddress` modes and only when the field has a value (`value.length > 0`).

---

## Estimate tab — `sections.jobEstimate` (`EstimateInfoSectionJobEstimate`)

| Field | Data type | Input mode | Min length | Max length | Other constraints |
| --- | --- | --- | --- | --- | --- |
| `jobSize` | Number | TextInput (FloatingPoint) | — | — | Numeric floating-point only; display format `V8`; right-aligned |
| `jobUnit` | String | UnitAutoComplete | 0 | 15 | Must resolve against known units; control-char-free |
| `jobCode` | String | TextInput (Text) | 0 | 50 (small) | Control-char-free |
| `jobDuration` | String | TextInput (Text) | 0 | 50 (small) | Control-char-free |
| `estimatorName` | String | TextInput (Text) | 0 | 100 (medium) | Control-char-free |
| `estimateType` | String | ComboBox | — | — | One of: `''`, `civil`, `commercial`, `government`, `industrial`, `institutional`, `other`, `residential` |
| `estimateStatus` | String | ComboBox | — | — | One of: `''`, `approved`, `cancelled`, `draft`, `pending`, `submitted`, `workInProgress` |
| `bidStatus` | String | ComboBox | — | — | One of: `''`, `cancelled`, `lost`, `submitted`, `won` |
| `bidDueDate` | String/Date | DateTimePicker | — | — | Format `D:T` (date **and** time). Valid only when `bidDueDate < startDate` (if a start date is set) |
| `startDate` | String/Date | DateTimePicker | — | — | Format `D` (date only). Valid only when `startDate > bidDueDate` (if a bid due date is set) |

Cross-field date rules (see `bidDueDateValidator` / `startDateValidator`):
- If no counterpart date is set, the field is considered valid.
- Otherwise the bid due date must come **before** the start date.

---

## Client tab — `sections.client` (`EstimateInfoSectionClient`)

All client fields are `DataType.String`, use `TextInput` mode, have `minTextLength: 0`, and are **control-character-free**. The only special mode is `emailAddress` (email-format validated).

| Field | Data type | Input mode | Min length | Max length | Other constraints |
| --- | --- | --- | --- | --- | --- |
| `name` | String | TextInput (Text) | 0 | 300 (large) | Control-char-free |
| `contact` | String | TextInput (Text) | 0 | 300 (large) | Control-char-free |
| `address1` | String | TextInput (Text) | 0 | 300 (large) | Control-char-free |
| `address2` | String | TextInput (Text) | 0 | 300 (large) | Control-char-free |
| `city` | String | TextInput (Text) | 0 | 100 (medium) | Control-char-free |
| `stateOrProvince` | String | TextInput (Text) | 0 | 100 (medium) | Control-char-free |
| `postalCode` | String | TextInput (Text) | 0 | 50 (small) | Control-char-free |
| `country` | String | TextInput (Text) | 0 | 100 (medium) | Control-char-free |
| `phoneNumber` | String | TextInput (Text) | 0 | 50 (small) | Control-char-free |
| `faxNumber` | String | TextInput (Text) | 0 | 50 (small) | Control-char-free |
| `emailAddress` | String | TextInput (EmailAddress) | 0 | 100 (medium) | Must be a valid email address (HTML5 email validity); control-char-free |
| `websiteAddress` | String | TextInput (Text) | 0 | 100 (medium) | Control-char-free |

> The Client tab is rendered in two layouts — a narrow single-column layout (`createRowsForClientTab`) and a wide two-column layout (`createWideRowsForClientTab`). Both use identical field types and length constraints; only the row grouping differs.

---

## Notes

- Min length `0` means the field is optional (empty is accepted); length limits are only enforced once the user enters text.
- ComboBox fields always include a leading empty option (`''`), i.e. "no selection".
- The class itself does not define constraints — it references shared constraint constants (`EstimateInfo.constraints.*`, `UnitWithCode.constraints.code`) and character-set/format rules from the shared text-input components.
