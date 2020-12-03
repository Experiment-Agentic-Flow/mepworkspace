import { inlineTranslocoLoader } from "./inline-transloco.loader";

describe("Inline Transloco Loader", () => {
    const importer = (lang, root) => {
        return Promise.resolve(`${lang} ${root}`);
    }

    it('Should generate loader for four default languages', done => {
        const loader = inlineTranslocoLoader(importer);

        const languages = Object.keys(loader);
        expect(languages.length).toEqual(4);
        languages.forEach(lang => {
            loader[lang]().then(result => {
                expect(result).toEqual(`${lang} i18n`)
                done();
            })
        })
    })

    it('Should generate loader for requested languages', done => {
        const languages = ["nl-SX", "en-US"];
        const loader = inlineTranslocoLoader(importer, languages);

        languages.forEach(lang => {
            loader[lang]().then(result => {
                expect(result).toEqual(`${lang} i18n`)
                done();
            })
        })
    })

    it('Should generate loader with specified root path for requested languages', done => {
        const root = 'asset/i18n';
        const languages = ["nl-SX", "en-US"];
        const loader = inlineTranslocoLoader(importer, languages, root);

        languages.forEach(lang => {
            loader[lang]().then(result => {
                expect(result).toEqual(`${lang} ${root}`)
                done();
            })
        })
    })
})