import { SelectionVm } from "./selection-vm";

export class CurateSearchVm{
    selectionsVm: SelectionVm[] = [];
    searchValue: string;

    constructor() {
        this.createMockData();
      }

    createMockData() {
        const categoryTypes = new SelectionVm();
        categoryTypes.selections = ['cat1', 'cat2', 'cat3', 'cat4'];
        categoryTypes.placeHolder = 'Category Type';
        categoryTypes.key = null;
    
        const manufacturer = new SelectionVm();
        manufacturer.selections = ['manufacter1', 'manufacter2', 'manufacter3', 'manufacter4'];
        manufacturer.placeHolder = 'Manufacturer';
        manufacturer.key = null;
    
        const productTypes = new SelectionVm();
        productTypes.selections = ['product1', 'product2', 'product3', 'product4'];
        productTypes.placeHolder = 'Product Type';
        productTypes.key = null;
    
        const materials = new SelectionVm();
        materials.selections = ['material1', 'material2', 'material3', 'material4'];
        materials.placeHolder = 'Material';
        materials.key = null;
    
        const installTypes = new SelectionVm();
        installTypes.selections = ['install1', 'install2', 'install3', 'install4'];
        installTypes.placeHolder = 'Install Type';
        installTypes.key = null;
    
        this.selectionsVm = [categoryTypes, manufacturer, productTypes, materials, installTypes];    }
}