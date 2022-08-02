import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { AddMemberUtil } from './add-member-helper.util';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { AddVariablesUtil } from './add-variable-helper.util';
import { browser, protractor } from 'protractor';
import { AssemblyGlobals } from '../../globals/assembly-global';
import { ImageUploadUtil } from '../../projectCreation/utils/image-upload-helper.util';

const assembliesPage = new AssembliesPage();
const createAssemblyPage = new CreateAssemblyPage();
const addMemberUtil = new AddMemberUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const addVariableUtil = new AddVariablesUtil();
const imageUploadUtil = new ImageUploadUtil();
const itemsPage = new ItemsPage();

const jsonCommon = require('../../common/testData/data.json');
export class CreateNewAssembliesUtil {
  public async createNewAssembly(newName: string = generateUniqueName(4)) {
    await assembliesPage.clickAssembliesRadioButton();
    await assembliesPage.clickAddButton();
    await createAssemblyPage.editAssemblyName(newName);
  };

  public async createNewAssemblyAndAddDetailsToIt(): Promise<{}> {
    const code = generateUniqueName(4);
    const assemblyMemo = generateUniqueName(4);
    const imageName = 'apple.png';
    const variableName = generateUniqueName(4);
    const variableUnit = 'cm';
    const variableNote = generateUniqueName(4);
    const assemblyFormulaUnit = 'in'

    await assembliesPage.clickAddButton();
    await createAssemblyPage.editAssemblyName();
    await browser.sleep(2000);
    await createAssemblyPage.enterAssemblyCode(code);
    await createAssemblyPage.enterAssemblyMemo(assemblyMemo);
    await imageUploadUtil.fileUpload('../../common/testData/Images/apple.png');
    await addMemberUtil.openAddToAssemblyDialog();
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addMemberUtil.selectItemsFromTheRightPaneAndAddToAssembly();
    const itemCode = await createAssemblyPage.getItemInputFieldTextFromEditItemMemberGeneralTab();
    await createAssemblyPage.getItemDescriptionInputFieldText();
    const memberFormulaUnit = await createAssemblyPage.getMemberFormulaUnitFromMemberRow(0);
    await createAssemblyPage.clickEditItemMemberFormulaTab();
    await createAssemblyPage.editFormulaDefinition(variableName, true);
    await createAssemblyPage.clickAssemblyMemberCheckBox();
    await addVariableUtil.addVariable(variableUnit, variableName);
    await createAssemblyPage.clickEditFormulaVariableGeneralTab();
    await createAssemblyPage.enterVariableNote(variableNote);
    await createAssemblyPage.clickWBSCheckBox();
    await createAssemblyPage.clickVariablesCheckBox();
    await createAssemblyPage.clickAssemblyFormulaCheckBox();
    await createAssemblyPage.selectAssemblyFormulaUnit(assemblyFormulaUnit);
    await createAssemblyPage.editFormulaDefinition(variableName, false);

    AssemblyGlobals.assemblyDetails = {
      "code": code,
      "description": AssemblyGlobals.assemblyName,
      "unit": assemblyFormulaUnit,
      "note": assemblyMemo,
      "formulaDefinition": variableName,
      "imageName": imageName,
      "variables": [{
        "name": variableName,
        "unit": variableUnit,
        "note": variableNote,
        "default": AssemblyGlobals.variableInit,
        "minimum": AssemblyGlobals.variableMin,
        "maximum": AssemblyGlobals.variableMax
      }],
      "members": [{
        "itemCode": itemCode,
        "description": AssemblyGlobals.itemDescription,
        "unit": memberFormulaUnit,
        "formulaDefinition": variableName
      }]
    }
    return AssemblyGlobals.assemblyDetails;
  }
}
