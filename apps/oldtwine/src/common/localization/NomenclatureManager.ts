import { Injectable} from "@angular/core"
import { LocalizationManager, LocaleId } from "../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"

// Simple class to manage nomenclature.  By "nomenclature" we mean words that a particular customer might
// want to redefine for the app.  For example, they might want to use the word
// "quote" rather than "estimate".
// This is balically a stub at the moment
// TODO: complete this once we have a way to store nomenclature in the DB 
// Presumably this will acquire and cache nomeclature settings from the server.
// For now there is just some hard-coded strings
// Question: should there be language-sensitive nomenclature?  That is to say, should we provide
// customers a way to set up nomenclature for multiple language.  This assume we would have a customer who
// would want to serve up Twine to its estimators in multiple languages.

@Injectable({ providedIn: "root" })
export class NomenclatureManager {
    private _cache: Map<NomenclatureItems, string>;

    constructor(
        private readonly _localizationManager: LocalizationManager) {
        if (!this._localizationManager)
            throw "Missing _localizationManager in NomenclatureManager";
    }

    get(key: NomenclatureItems) {
        if (!this._cache) {
            this.loadFromServer();
        }

        let value = this._cache.get(key);

        if (!value) {
            console.log("no NomenclatureItems with key: " + key);
            value = "???";
        }

        if (key == NomenclatureItems.ThisAssetTypeProject ||
            key == NomenclatureItems.ThisAssetTypeEstimate) {
            let locale = this._localizationManager.getLocaleId();
            if (locale.primary != "en") {
                value = "(" + locale.primary + ")" + value;
            }
        }



        return value;
    }

    private loadFromServer() {
        // TODO load the cache from the server
        let data = [
            { key: NomenclatureItems.AssetTypeProject, value: "Project" },
            { key: NomenclatureItems.AssetTypeProjects, value: "Projects" },
            { key: NomenclatureItems.ThisAssetTypeProject, value: "this Project" },
            { key: NomenclatureItems.AssetTypeEstimate, value: "Estimate" },
            { key: NomenclatureItems.AssetTypeEstimates, value: "Estimates" },
            { key: NomenclatureItems.ThisAssetTypeEstimate, value: "this Estimate" },
            {key: NomenclatureItems.AssetTypeCostLibrary, value: "Cost Library"},
            { key: NomenclatureItems.AssetTypeUser, value: "User" },
            { key: NomenclatureItems.AssetTypeUsers, value: "Users" },
            { key: NomenclatureItems.AssetTypeRole, value: "Role" },
            { key: NomenclatureItems.AssetTypeRoles, value: "Roles" },
            { key: NomenclatureItems.AssetTypeDivision, value: "Division" },
            { key: NomenclatureItems.AssetTypeDivisions, value: "Divisions" },
        ];

        this._cache = new Map<NomenclatureItems, string>();
        data.forEach(entry => { this._cache.set(entry.key, entry.value); });
    }

    reset() {
        delete this._cache;
    }
}

export enum NomenclatureItems {
    none = 0,
    AssetTypeProject = 1,
    AssetTypeProjects = 2,
    AssetTypeEstimate = 3,
    AssetTypeEstimates = 4,
    AssetTypeUser = 5,
    AssetTypeUsers = 6,
    ThisAssetTypeProject = 7,
    ThisAssetTypeEstimate = 8,
    AssetTypeRole = 9,
    AssetTypeRoles = 10,
    AssetTypeDivision = 11,
    AssetTypeDivisions = 12,
    AssetTypeCostLibrary = 13,
}
