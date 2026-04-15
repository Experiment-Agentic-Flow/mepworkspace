import { CableEuroClassification, CableEuroClassificationOptions, EuroClass } from "@hcworkspace/electricaldomain/cable/data-access";

export function getEuroClassificationDisplayValue(ec: CableEuroClassification, opts: CableEuroClassificationOptions ): string {

  let defaultDisplayValue = 'Undefined, Undefined, Undefined, Undefined';

  if (!ec || !opts) {
    return defaultDisplayValue;
  }

  // If any of the properties are missing, we will display 'Undefined' for that property
  const defaultUndefined = opts.euroClass.availableOptions.find((o: any) => o.value === EuroClass.Undefined)?.displayValue ?? 'Undefined';

  return `${opts.euroClass.availableOptions.find((o: any) => o.value === ec.euroClass)?.displayValue ?? defaultUndefined},  
      ${opts.smokeProduction.availableOptions.find((o: any) => o.value === ec.smokeProduction)?.displayValue ?? defaultUndefined}, 
      ${opts.flamingDroplets.availableOptions.find((o: any) => o.value === ec.flamingDroplets)?.displayValue ?? defaultUndefined},
      ${opts.acidity.availableOptions.find((o: any) => o.value === ec.acidity)?.displayValue ?? defaultUndefined}`;
  }
