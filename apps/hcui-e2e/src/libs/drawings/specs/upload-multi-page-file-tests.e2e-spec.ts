import { DrawingsPage } from '../pages/drawings.page';
import { logInIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/navigation-helper.util';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { getCurrentDate } from '../../common/utils/date-time-helper.util';
import { verifyUploadTime } from '../utils/date-time-helper.util';

describe('Upload multi page file tests', ()=>{
    const drawingsPage = new DrawingsPage(); 

    beforeAll(()=>{              
        logInIfUserIsNotAlreadyLoggedIn();
        createNewEstimate('Upload Multi Page File');
        drawingsPage.uploadFilesOneByOne('4PagePDF.pdf'); 
    })

    afterAll(() => {
        deleteEstimates('Upload Multi Page File');
    });

    it('ensure that correct number of rows are displayed in the list', ()=> {
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(4);
    });    

    it('ensure that auto created drawing names are correct', ()=> {
        drawingsPage.getNumberOfDrawingsInTheList().then((noOfPages)=>{
            for(let i=0; i<noOfPages; i++){
                const pageNumber = i+1;
                expect(drawingsPage.getDrawingNameText(i)).toMatch('4PagePDF_'+pageNumber);
            }
        })
    })

    it('ensure that scale and uploaded date and time are correct', ()=> {
        drawingsPage.getNumberOfDrawingsInTheList().then((noOfPages)=>{
            for(let i=0; i<noOfPages; i++){
                verifyUploadTime(i).then((result)=>{
                    expect(result).toBe(true);
                })
                expect(drawingsPage.getDrawingUploadDate(i)).toEqual(getCurrentDate());        
                expect(drawingsPage.getDrawingScaleText(i)).toMatch("Not set");
            }
        })
    })

    it('ensure that all drawings can be previewed', ()=> {
        drawingsPage.getNumberOfDrawingsInTheList().then((noOfPages)=>{
            for(let i=0; i<noOfPages; i++){
                const pageNumber = i+1;
                drawingsPage.clickPreviewImage(i);
                expect(drawingsPage.getPreviewImageTitle()).toMatch('4PagePDF_'+pageNumber);
                drawingsPage.closePreviewImage();
            }
        })
    })
})