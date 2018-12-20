import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { verifyUploadTime } from '../utils/upload-helper.util';
import { getCurrentDate } from '../../common/utils/date-time-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';

describe('Upload single file tests', ()=>{
    const drawingsPage = new DrawingsPage(); 
    const estimateName = 'Upload Single File';

    beforeAll(()=>{              
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
        drawingsPage.uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf'); 
    })

    afterAll(() => {
        deleteEstimates(estimateName);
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