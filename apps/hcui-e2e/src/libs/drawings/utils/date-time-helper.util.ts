import { DrawingsPage } from '../pages/drawings.page';
import { getCurrentTime } from '../../common/utils/date-time-helper.util';

export function verifyUploadTime(rowNumber): any {
    const drawingsPage = new DrawingsPage();
    return drawingsPage.getDrawingUploadTime(rowNumber).then((uploadTime) => {
        if ((getCurrentTime() - uploadTime) <= 0.05) {
            return true;
        } else {
            return false;
        }
    })
}
