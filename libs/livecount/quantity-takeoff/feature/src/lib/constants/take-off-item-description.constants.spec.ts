import { InvisibleUnicode, invisibleUnicodeText, stripInvisibleUnicodeCharacters } from "./take-off-item-description.constants";

describe('stripInvisibleUnicodeCharacters', () => {
    const cases: { request: string, expected: string }[] = [
        { request: null, expected: null },
        { request: undefined, expected: undefined },
        { request: '', expected: '' },
        { request: InvisibleUnicode.ZeroWidthSpace, expected: '' },
        { request: InvisibleUnicode.ZeroWidthNonJoiner, expected: '' },
        { request: InvisibleUnicode.ZeroWidthJoiner, expected: '' },
        { request: invisibleUnicodeText, expected: '' },
        { request: `aBc${InvisibleUnicode.ZeroWidthSpace}DeF`, expected: 'aBcDeF' },
        { request: `aBc${InvisibleUnicode.ZeroWidthNonJoiner}DeF`, expected: 'aBcDeF' },
        { request: `aBc${InvisibleUnicode.ZeroWidthJoiner}DeF`, expected: 'aBcDeF' },
        { request: `aBc${invisibleUnicodeText}DeF`, expected: 'aBcDeF' },
    ];

    cases.forEach(testData => {
        it(`should return ${testData.expected} for ${testData.request}`, () => {
            expect(stripInvisibleUnicodeCharacters(testData.request)).toEqual(testData.expected);
        })
    });
});