import { CreateCostLibraryPage } from "../pages/create-cost-library.page";
import { createBrotliDecompress } from "zlib";
import { browser } from "protractor";


export class CreateNewCostLibraryUtil { 

  
  public async createNewCostLibrary(libraryName) {

      const createCostLibraryPage = new CreateCostLibraryPage();

      await createCostLibraryPage.enterNewCostLibraryName(libraryName);

      await createCostLibraryPage.clickCreateButton();
      
  };

}; // end CreateNewCostLibraryUtil