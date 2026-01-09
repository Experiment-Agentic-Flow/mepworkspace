import { availableLanguages } from './config/transloco-scope.config';

export const translocoScopeLoader = availableLanguages.reduce((acc: any, lang) => {
	acc[lang] = () =>
		Promise.all([
			import(`./assets/i18n/${lang}.json`), 
		]).then(
			([contextTranslations]) => ({
				...contextTranslations.default,
			})
		);
	return acc;
}, {});
