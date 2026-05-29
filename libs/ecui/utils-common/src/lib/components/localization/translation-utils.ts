import { TranslocoService } from '@jsverse/transloco';

export class TranslationUtils {
  static suppressConsoleWarnings(translation: TranslocoService, disable: boolean): boolean {
    let currentValue = false;

    if (translation?.config) {
      // not ideal, but good enough for now
      currentValue = translation.config.prodMode;
      translation.config.prodMode = disable;
    }

    return currentValue;
  }

  static compareLanguages(lang1: { key: string; value: object }, lang2: { key: string; value: object }) {
    let lang1Keys = Object.keys(lang1.value).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    const errors: string[] = [];
    const warnings: string[] = [];
    const lang1Name = lang1.key;
    const lang2Name = lang2.key;
    const prefix = lang2Name + ' - ';

    const skipThese = [
      'drawingsFeature.',
      'canvas.',
      'autoCount.',
      'sharedAnnotations.',
      'layersFeature.',
      'layersDataAccess.',
      'mepGrid.',
      'stylesFeature.',
      'sharedUi.',
      'sharedViews.',
    ];

    let lang1Value: string;
    let lang2Value: string;
    let currentKey: string;

    try {
      lang1Keys.forEach((key) => {
        const skip = skipThese.some((prefix) => key.startsWith(prefix));
        if (!skip) {
          currentKey = key;
          lang1Value = lang1.value[key];
          lang2Value = lang2.value[key];
          const outNames = '<' + lang1Name + '>/<' + lang2Name + '>';
          if (lang1Value && !lang2Value) {
            errors.push(
              'Translation file error: ' + outNames + " - transloco key '" + key + "' is not in other language"
            );
          } else if (lang1Value == lang2Value) {
            warnings.push(
              'Translation file warning: ' +
                outNames +
                " transloco key '" +
                key +
                "' has identical value ('" +
                lang2Value +
                "'). This might not be a problem."
            );
          } else if (typeof lang2Value === 'string' && lang2Value.startsWith(prefix)) {
            let clipped = lang2Value.substring(prefix.length);
            if (clipped != lang1Value) {
              warnings.push(
                'Translation file warning: ' +
                  outNames +
                  " transloco key '" +
                  key +
                  "' has diff lang-dash-prefixed value ('" +
                  lang2Value +
                  "'). This might not be a problem."
              );
            }
          }
        }
      });
    } catch (error) {
      console.log('Error: ' + JSON.stringify(error));
    }

    console.log('');
    console.log(
      '-----------------------------------------------------------------------------------------------------------------'
    );
    console.log(
      '---------------------------------------  Start Translation Issues -----------------------------------------------'
    );

    console.log(
      '------ Checking between: ' +
        lang1Name +
        ' and  ' +
        lang2Name +
        ' --- Errors: ' +
        errors.length +
        '  Warnings: ' +
        warnings.length
    );

    errors.sort();
    warnings.sort();
    let last: string;

    errors.forEach((error) => {
      if (error != last) {
        console.log(error);
        last = error;
      }
    });

    last = undefined;
    warnings.forEach((warning) => {
      if (warning != last) {
        console.log(warning);
        last = warning;
      }
    });

    console.log(
      '-----------------------------------------  End Translation Issues -----------------------------------------------'
    );
    console.log(
      '-----------------------------------------------------------------------------------------------------------------'
    );
    console.log('');
  }
}
