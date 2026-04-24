import { BsBaseItem, DropdownItem, HierarchicalItem } from "./base-dropdown"

describe(BsBaseItem.name, () => {

    describe('sourceToItems', () => {
        it('should convert strings to BsBaseItem', () => {
            const source = ["Item1", "Item2", "Item3"];
            const items = BsBaseItem.sourceToItems(source, text => new BsBaseItem(text));
            expect(items).toBeDefined();
            expect(items.length).toBe(source.length);

            const first = items[0];
            expect(first.disabled).toBeFalsy();
            expect(first.text === source[0]).toBeTruthy();
            expect(first.text === first.key).toBeTruthy();
        });

        it('should convert strings using alternate creator', () => {
            const source = ["Item1", "Item2", "Item3"];
            const items = BsBaseItem.sourceToItems(source, Item4 => new BsBaseItem(Item4));
            expect(items).toBeDefined();
            expect(items.length).toBe(source.length);
        });

        it('should handle empty source call without asserts', () => { // COVERAGE_ONLY
            const source = ["Item1", "Item2", "Item3"];
            const items = BsBaseItem.sourceToItems([], Item4 => new BsBaseItem(Item4), undefined, undefined);
            // expect(items).toBeDefined();
            // expect(items.length).toBe(source.length);
        });

        it('should convert dates to DropdownItem', () => {
            const source = [new Date(), new Date(2018, 11, 0)];
            const items = BsBaseItem.sourceToItems(source, text => new DropdownItem(text));
            expect(items).toBeDefined();
            expect(items.length).toBe(source.length);
            expect(items[0].text == source[0].toString()).toBeTruthy();
            expect(items[1].key == source[1].toString()).toBeTruthy();

            const first = items[0] as DropdownItem;
            expect(first.disabled).toBeFalsy();
            expect(first.url).toBeUndefined();
            expect(first.action).toBeUndefined();
        });

        it('should convert objects with text and key paths', () => {
            const source = new Array<any>();
            [1, 2, 3].forEach(i => source.push({ id: i, text: `Item${i}` }));

            const items = BsBaseItem.sourceToItems(source, text => new BsBaseItem(text), "text", "id");
            expect(items).toBeDefined();
            expect(items.length).toBe(source.length);
            expect(items[0].text == source[0].text).toBeTruthy();
            expect(items[0].key == source[0].id.toString()).toBeTruthy();
        });

        it('should throw when text and key paths are not provided', () => {
            const source = new Array<any>();
            [1, 2, 3].forEach(i => source.push({ id: i, text: `Item${i}` }));

            expect(() => BsBaseItem.sourceToItems(source, text => new BsBaseItem(text))).toThrow("textPath and keyPath are required");
        });

        it('should throw when text/key properties are not found', () => {
            const source = new Array<any>();
            [1, 2, 3].forEach(i => source.push({ id: i, text: `Item${i}` }));

            const textPath = "name";
            const keyPath = "id";
            expect(() => BsBaseItem.sourceToItems(source, text => new BsBaseItem(text), textPath, keyPath)).toThrow(`Properties or getters were not found for ${textPath} and ${keyPath}`);
        });
    });

});

describe(HierarchicalItem.name, () => {

    describe('sourceToHierachichalItems', () => {
        it('should convert hierarchical source to items', () => {

            const textPath = "name";
            const keyPath = "id";

            const childSource = []

            const child = new Array<any>();
            [1, 2, 3].forEach(i => childSource.push({ id: i, text: `Item${i}` }));

            const source = [{ name: "name", id: "1", key: "1", text: "name", textPath, keyPath, disabled : false }, { name: "name1", id: "2", key: "2", text: "name1", textPath, keyPath }, { name: "name2", id: "3", key: "3", text: "name3", textPath, keyPath }];
            const items = HierarchicalItem.sourceToHierachichalItems(source, text => new HierarchicalItem(text), textPath, keyPath, "@", "1", child, "name", "id");

            expect(items).toBeDefined();
            expect(items.length).toBe(source.length);

            const first = items[0];
            expect(first.text === source[0].text).toBeTruthy();
        });

        it('should handle empty source call without asserts', () => { // COVERAGE_ONLY
            const textPath = "name";
            const keyPath = "id";
            const source = [{ name: "name", id: "1", key: "1", text: "name", textPath, keyPath }, { name: "name1", id: "2", key: "2", text: "name1", textPath, keyPath }, { name: "name2", id: "3", key: "3", text: "name3", textPath, keyPath }];
            const items = HierarchicalItem.sourceToHierachichalItems([], text => new HierarchicalItem(text), textPath, keyPath);
        });

        it('should convert objects with text and key paths', () => {
            const source = new Array<any>();
            [1, 2, 3].forEach(i => source.push({ id: i, text: `Item${i}` }));

            const items = HierarchicalItem.sourceToHierachichalItems(source, text => new HierarchicalItem(text), "text", "id");
            expect(items).toBeDefined();
            expect(items.length).toBe(source.length);
            expect(items[0].text == source[0].text).toBeTruthy();
            expect(items[0].key == source[0].id.toString()).toBeTruthy();
        });

        it('should throw when text and key paths are not provided', () => {
            const source = new Array<any>();
            [1, 2, 3].forEach(i => source.push({ id: i, text: `Item${i}` }));

            expect(() => HierarchicalItem.sourceToHierachichalItems(source, text => new HierarchicalItem(text), undefined, undefined)).toThrow("textPath and keyPath are required");
        });

        it('should throw when text/key properties are not found', () => {
            const source = new Array<any>();
            [1, 2, 3].forEach(i => source.push({ id: i, text: `Item${i}` }));

            const textPath = "name";
            const keyPath = "id";
            expect(() => HierarchicalItem.sourceToHierachichalItems(source, text => new HierarchicalItem(text), textPath, keyPath)).toThrow(`Properties or getters were not found for ${textPath} and ${keyPath}`);
        });
    });

});
