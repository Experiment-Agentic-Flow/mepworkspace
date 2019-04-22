import { BaseSettings } from '../../common/settings/BaseSettings';

export class ViewerSettings extends BaseSettings {
    upgrade(source: object): boolean {
        if (source.hasOwnProperty("embedViewer3D"))
            this.embedViewer3D = source["embedViewer3D"];
        return super.upgrade(source);
    }

    embedViewer3D = true;
}
