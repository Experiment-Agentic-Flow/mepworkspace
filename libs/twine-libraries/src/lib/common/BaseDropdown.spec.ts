import { BsBaseItem, DropdownItem, HierarchicalItem, BaseDropdown } from "./BaseDropdown"
import { async, TestBed, ComponentFixture } from "@angular/core/testing/testing";
import { Key } from '@grapecity/wijmo';
import { FormsModule } from "@angular/forms";
import { TestHelper } from "../../test/TestHelper";
import { RouterTestingModule } from "@angular/router/testing";
import { MatIconModule } from "@angular/material/icon";
import { HttpClientModule } from "@angular/common/http";

describe(BsBaseItem.name, () => {
    it("can convert strings to BsBaseItem", () => {
        let source = ["Item1", "Item2", "Item3"];
        let items = BsBaseItem.sourceToItems(source, text => new BsBaseItem(text));
        expect(items).toBeDefined();
        expect(items.length).toBe(source.length);

        let first = items[0];
        expect(first.disabled).toBeFalsy();
        expect(first.text == source[0]).toBeTruthy();
        expect(first.text == first.key).toBeTruthy();
    });

    it("BsBaseItem", () => {
        let source = ["Item1", "Item2", "Item3"];
        let items = BsBaseItem.sourceToItems(source, Item4 => new BsBaseItem(Item4));
        expect(items).toBeDefined();
        expect(items.length).toBe(source.length);
    });

    it("BsBaseItem", () => {
        let source = ["Item1", "Item2", "Item3"];
        let items = BsBaseItem.sourceToItems([], Item4 => new BsBaseItem(Item4), undefined, undefined);
        // expect(items).toBeDefined();
        // expect(items.length).toBe(source.length);
    });

    it("can convert dates to DropdownItem", () => {
        let source = [new Date(), new Date(2018, 11, 0)];
        let items = BsBaseItem.sourceToItems(source, text => new DropdownItem(text));
        expect(items).toBeDefined();
        expect(items.length).toBe(source.length);
        expect(items[0].text == source[0].toString()).toBeTruthy();
        expect(items[1].key == source[1].toString()).toBeTruthy();

        let first = items[0] as DropdownItem;
        expect(first.disabled).toBeFalsy();
        expect(first.url).toBeUndefined();
        expect(first.action).toBeUndefined();
    });

    it("can convert objects with text and key paths", () => {
        let source = new Array<any>();
        [1, 2, 3].forEach(i => source.push({ id: i, text: `Item${i}` }));

        let items = BsBaseItem.sourceToItems(source, text => new BsBaseItem(text), "text", "id");
        expect(items).toBeDefined();
        expect(items.length).toBe(source.length);
        expect(items[0].text == source[0].text).toBeTruthy();
        expect(items[0].key == source[0].id.toString()).toBeTruthy();
    });

    it("cannot convert objects without given text and key paths", () => {
        let source = new Array<any>();
        [1, 2, 3].forEach(i => source.push({ id: i, text: `Item${i}` }));

        expect(() => BsBaseItem.sourceToItems(source, text => new BsBaseItem(text))).toThrow("textPath and keyPath are required");
    });

    it("cannot convert objects without text and key properties", () => {
        let source = new Array<any>();
        [1, 2, 3].forEach(i => source.push({ id: i, text: `Item${i}` }));

        let textPath = "name";
        let keyPath = "id";
        expect(() => BsBaseItem.sourceToItems(source, text => new BsBaseItem(text), textPath, keyPath)).toThrow(`Properties ${textPath} and ${keyPath} not found`);
    });
});

describe(HierarchicalItem.name, () => {
    it("can convert strings to BsBaseItem", () => {

        let textPath = "name";
        let keyPath = "id";

        let childSource = []

        let child = new Array<any>();
        [1, 2, 3].forEach(i => childSource.push({ id: i, text: `Item${i}` }));

        let source = [{ name: "name", id: "1", key: "1", text: "name", textPath, keyPath }, { name: "name1", id: "2", key: "2", text: "name1", textPath, keyPath }, { name: "name2", id: "3", key: "3", text: "name3", textPath, keyPath }];
        let items = HierarchicalItem.sourceToHierachichalItems(source, text => new HierarchicalItem(text), textPath, keyPath, "1", child, "name", "id");

        expect(items).toBeDefined();
        expect(items.length).toBe(source.length);

        let first = items[0];
        expect(first.text == source[0].text).toBeTruthy();
    });

    it("can convert dates to DropdownItem", () => {
        let textPath = "name";
        let keyPath = "id";
        let source = [{ name: "name", id: "1", key: "1", text: "name", textPath, keyPath }, { name: "name1", id: "2", key: "2", text: "name1", textPath, keyPath }, { name: "name2", id: "3", key: "3", text: "name3", textPath, keyPath }];
        let items = HierarchicalItem.sourceToHierachichalItems([], text => new HierarchicalItem(text), textPath, keyPath);
    });

    it("can convert objects with text and key paths", () => {
        let source = new Array<any>();
        [1, 2, 3].forEach(i => source.push({ id: i, text: `Item${i}` }));

        let items = HierarchicalItem.sourceToHierachichalItems(source, text => new HierarchicalItem(text), "text", "id");
        expect(items).toBeDefined();
        expect(items.length).toBe(source.length);
        expect(items[0].text == source[0].text).toBeTruthy();
        expect(items[0].key == source[0].id.toString()).toBeTruthy();
    });

    it("cannot convert objects without given text and key paths", () => {
        let source = new Array<any>();
        [1, 2, 3].forEach(i => source.push({ id: i, text: `Item${i}` }));

        expect(() => HierarchicalItem.sourceToHierachichalItems(source, text => new HierarchicalItem(text))).toThrow("textPath and keyPath are required");
    });

    it("cannot convert objects without text and key properties", () => {
        let source = new Array<any>();
        [1, 2, 3].forEach(i => source.push({ id: i, text: `Item${i}` }));

        let textPath = "name";
        let keyPath = "id";
        expect(() => HierarchicalItem.sourceToHierachichalItems(source, text => new HierarchicalItem(text), textPath, keyPath)).toThrow(`Properties ${textPath} and ${keyPath} not found`);
    });
});


