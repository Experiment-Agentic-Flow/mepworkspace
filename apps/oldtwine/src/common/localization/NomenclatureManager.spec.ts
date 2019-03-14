import { NomenclatureManager, NomenclatureItems } from "./NomenclatureManager"
import { LocalizationManager } from "../../common/localization/LocalizationManager"

describe(NomenclatureManager.name, () => {
   let localizationManager = new LocalizationManager();
    let subject = new NomenclatureManager(localizationManager);

    // TODO: Finish
    it("must have Project", () => {
        expect(subject.get(NomenclatureItems.AssetTypeProject)).toBeDefined()
    });
});
