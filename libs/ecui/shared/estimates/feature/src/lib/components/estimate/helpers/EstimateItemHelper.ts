import {
    TakeoffServiceEstimateItem
} from '@hcworkspace/ecui/shared/estimates/data-access';
//import { environment } from 'apps/ecui/src/environments/environment';
import { Guid } from 'guid-typescript';
import { Estimate } from '../../../data/Estimate';
import { EstimateItem, EstimateItemParentFooter, EstimateItemParentHeader } from '../../../data/EstimateItem';

export class EstimateItemHelper {
    static readonly endAssemblyConst = "End Assembly";
    static endAssembly: string = EstimateItemHelper.endAssemblyConst;

   // static parseEstimateItems(estimateOrId: Estimate | string, dtos: TakeoffServiceEstimateItemDto[], estimateItems: EstimateItem[]): number { /*** Construct Estimate Item Service***/
      static parseEstimateItems(estimateOrId: Estimate | string, dtos: EstimateItem[], estimateItems: EstimateItem[]) { /*** Construct Estimate Item Service***/
        let estimateHeaderItemFixedId = "";
        let estimateAssemblyHeaderItem: EstimateItemParentHeader;
        let lastAssemblyMember: EstimateItem;
        const sortedEstimateItems: EstimateItem[] = [];

        for (let index = 0; index < dtos.length; ++index) {
            const dto = dtos[index];
            const estimateItem = TakeoffServiceEstimateItem.getEstimateItem(dto);
            sortedEstimateItems.push(estimateItem);
        }

        sortedEstimateItems.sort((a , b) => a.order - b.order);

        for (let index = 0; index < sortedEstimateItems.length; ++index) {
          let estimateItem = sortedEstimateItems[index];

            const isAssemblyFooter = !!estimateItem.assemblyHeaderId && estimateItem.description.startsWith("(" + EstimateItemHelper.endAssembly);

            // this should not happen, only if we have buggy old estimates, but silently skip
            if (isAssemblyFooter)
                continue;

            const isAssemblyHeader = estimateItem.isAssemblyHeader;
            const isAssemblyMember = estimateItem.isAssemblyMember;
            const isNormalItem = ! (isAssemblyHeader || isAssemblyMember);

            // Commented out for coverage
            // DEV: Uncomment when you need it but don't check it in
            //if (isAssemblyMember && ! estimateAssemblyHeaderItem && ! environment.production)
            //    console.log("Assembly member with no assembly header at row " + (index + 1));

            if (index > 0 && (isNormalItem || isAssemblyHeader)) {
                if (estimateAssemblyHeaderItem) {
                    const estimateFooterItem = EstimateItemHelper.footerFromAssemblyHeader(estimateAssemblyHeaderItem);
                    estimateFooterItem.order = lastAssemblyMember ? lastAssemblyMember.order + 0.5 : estimateAssemblyHeaderItem.order + 0.5;
                    estimateItems.push(estimateFooterItem);
                    estimateAssemblyHeaderItem = undefined;
                    lastAssemblyMember = undefined;
                }
            }

            if (isAssemblyHeader) {
                estimateAssemblyHeaderItem = new EstimateItemParentHeader(estimateOrId, estimateItem.id);

                Object.assign(estimateAssemblyHeaderItem, estimateItem);
                if (estimateItem.id === estimateItem.assemblyHeaderId) {
                    // buggy entry, fix
                    estimateAssemblyHeaderItem.id = Guid.create().toString();
                    estimateHeaderItemFixedId = estimateAssemblyHeaderItem.id;
                }

                estimateItem = estimateAssemblyHeaderItem;

            } else {
                if (isAssemblyMember && estimateAssemblyHeaderItem) {// && estimateItem.assemblyHeaderId == estimateAssemblyHeaderItem.assemblyHeaderId) {
                    if (estimateHeaderItemFixedId)
                        estimateItem.parentItemId = estimateHeaderItemFixedId;
                    lastAssemblyMember = estimateItem;
                }
            }

            estimateItems.push(estimateItem);
        }

        if (estimateAssemblyHeaderItem) {
            const estimateFooterItem = EstimateItemHelper.footerFromAssemblyHeader(estimateAssemblyHeaderItem);
            estimateFooterItem.order = lastAssemblyMember ? lastAssemblyMember.order + 0.5 : estimateAssemblyHeaderItem.order + 0.5;
            estimateItems.push(estimateFooterItem);
        }
    }

    private static footerFromAssemblyHeader(header: EstimateItemParentHeader): EstimateItemParentFooter {
        const estimateFooterItem = new EstimateItemParentFooter(header.estimateId, Guid.create().toString());
        
        header.estimateItemParentFooter = estimateFooterItem;
        estimateFooterItem.estimateItemParentHeader = header;
        
        estimateFooterItem.description = `(${EstimateItemHelper.endAssembly}: ${header.description})`;
        estimateFooterItem.parentItemId = header.id;
        estimateFooterItem.assemblyHeaderId = header.assemblyHeaderId;
        estimateFooterItem.afterIdsLoaded();

        return estimateFooterItem;
    }
}
