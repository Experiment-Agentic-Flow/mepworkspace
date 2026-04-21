import { Acidity, CableEuroClassification, CableEuroClassificationOptions, EuroClass, FlamingDroplets, SmokeProduction } from "@hcworkspace/electricaldomain/cable/data-access";

export function getEuroClassificationDisplayValue(ec: CableEuroClassification, opts: CableEuroClassificationOptions, undefinedTranslatedValue: string = 'Undefined'): string {

  if (!ec || !opts) {
    return `${undefinedTranslatedValue}, ${undefinedTranslatedValue}, ${undefinedTranslatedValue}, ${undefinedTranslatedValue}`;
  }

  return `${opts.euroClass.availableOptions.find((o: any) => o.value === ec.euroClass)?.displayValue ?? undefinedTranslatedValue},  
      ${opts.smokeProduction.availableOptions.find((o: any) => o.value === ec.smokeProduction)?.displayValue ?? undefinedTranslatedValue}, 
      ${opts.flamingDroplets.availableOptions.find((o: any) => o.value === ec.flamingDroplets)?.displayValue ?? undefinedTranslatedValue},
      ${opts.acidity.availableOptions.find((o: any) => o.value === ec.acidity)?.displayValue ?? undefinedTranslatedValue}`;
  }

  // This function is used to normalize the euro classification values by cross-referencing them with the available options.
  export function getNormalizedEuroClassification(ec: CableEuroClassification, opts: CableEuroClassificationOptions): CableEuroClassification {

    if (!opts) {
      // If options & euro classification are not available; return undefined.
      if (!ec) {
        return {
          euroClass: EuroClass.Undefined,
          smokeProduction: SmokeProduction.Undefined,
          flamingDroplets: FlamingDroplets.Undefined,
          acidity: Acidity.Undefined,
        };
      }
      // If options are not available but euro classification is, we can return the provided euro classification.
      return ec;
    }

    return {
      euroClass:
        opts.euroClass.availableOptions.find((o: any) => o.value === ec.euroClass)?.value ?? EuroClass.Undefined,
      smokeProduction:
        opts.smokeProduction.availableOptions.find((o: any) => o.value === ec.smokeProduction)?.value ??
        SmokeProduction.Undefined,
      flamingDroplets:
        opts.flamingDroplets.availableOptions.find((o: any) => o.value === ec.flamingDroplets)?.value ??
        FlamingDroplets.Undefined,
      acidity: opts.acidity.availableOptions.find((o: any) => o.value === ec.acidity)?.value ?? Acidity.Undefined,
    };
  }
