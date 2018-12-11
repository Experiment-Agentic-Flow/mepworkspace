import { DrawingsPage } from '../pages/drawings.page';
import { logInIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/navigation-helper.util';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { verifyUploadTime } from '../utils/date-time-helper.util';
import { getCurrentDate } from '../../common/utils/date-time-helper.util';

describe('Upload single file tests', ()=>{
    const drawingsPage = new DrawingsPage(); 

    beforeAll(()=>{              
        logInIfUserIsNotAlreadyLoggedIn();
        createNewEstimate('Upload Single File');
        drawingsPage.uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf'); 
    })

    afterAll(() => {
        deleteEstimates('Upload Single File');
    });

    it('ensure that correct number of rows are displayed', ()=> {
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(1);
    })

    it('ensure that uploaded file appears in the data list and file name is correct', ()=> {
        expect(drawingsPage.getDrawingNameText(0)).toMatch('E4.05 Roof Level Power Plan');
    });

    it('ensure that uploaded file appears in the data list and scale and upload date and time are correct', ()=> {
        verifyUploadTime(0).then((result)=>{
            expect(result).toBe(true);
        })
        expect(drawingsPage.getDrawingUploadDate(0)).toEqual(getCurrentDate());        
        expect(drawingsPage.getDrawingScaleText(0)).toMatch("Not set");
    });
})