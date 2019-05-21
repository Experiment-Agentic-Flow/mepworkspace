import { NameSearchProvider } from "../../common/autoComplete/SearchProviders";
import { TextInputLogic } from "../../common/textinput/TextInputLogic";
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { CostCenterVM } from 'apps/twineui/src/app/viewModel/costcenter';

// Logic for CostLibraryComponent
// TODO: Copy more from oldtwine
export class CostLibraryLogic {
    library: LibraryDataVM;
    private _costCenters: CostCenterVM[];

    // Tuple of [text, value]
    readonly breadcrumbItems: [string, string][] = [];

    readonly costCenterSearchProvider = new NameSearchProvider<CostCenterVM>();
    readonly costCenterSearchLogic = new TextInputLogic();

    get costCentersToDisplayAsChips(): CostCenterVM[] {
        if (!this.library)
            return [];

        if (!this._costCenters) {
            //this._costCenters = this.library.costCenters.getAll();
            this._costCenters = [];
            this.library.costCenters.forEach(vm => this._costCenters.push(vm));
        }

        return this._costCenters;
    }
}