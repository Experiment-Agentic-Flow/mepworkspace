/*
* Define TypeScript types to represent ISO 8601 date strings in the format (utc):
* `YYYY-MM-DDTHH:mm:ss.sssZ`
*
* This helps ensure that date strings conform to the expected format in both API and UI.
* TODO: Move to shared models so it can be used across multiple "modules".
*/

type TYear         = `${number}${number}${number}${number}`;
type TMonth        = `${number}${number}`;
type TDay          = `${number}${number}`;
type THours        = `${number}${number}`;
type TMinutes      = `${number}${number}`;
type TSeconds      = `${number}${number}`;
type TMilliseconds = `${number}${number}${number}`;

//--- Represent a string like `2021-01-08`
export type TDateISODate = `${TYear}-${TMonth}-${TDay}`;

//--- Represent a string like `14:42:34.678`
export type TDateISOTime = `${THours}:${TMinutes}:${TSeconds}.${TMilliseconds}`;

//--- Represent a string like `2021-01-08T14:42:34.678Z`
export type TDateISO = `${TDateISODate}T${TDateISOTime}Z`;
