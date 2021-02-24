const Excel = require('exceljs');
const xlsx = require('xlsx');
const dateFormat = require('dateformat');

export class EmailHelper {
    async setUpImap(username: string, password: string): Promise<{}> {
        const imap = {
            user: username,
            password: password,
            host: "imap.gmail.com",
            port: 993, // imap port
            tls: true,// use secure connection
            tlsOptions: { rejectUnauthorized: false },
            search: ["UNSEEN"]
        };
        return imap;
    }

    async getEmailInfo(notifierClient): Promise<any[]> {
        const emailInfo = [];
        await new Promise((resolve) => {
            notifierClient
                .on('mail', mail => {
                    emailInfo.push(mail.from[0].address, mail.subject, JSON.stringify(mail.html.replace(/(<([^>]+)>)/gi, "")));
                    resolve(emailInfo);
                })
                .start();
        })
        return emailInfo;
    }

    async getAttachmentInfo(attachmentDetails): Promise<any[]> {
        const attachmentInfo = [];
        const data = attachmentDetails;
        const arr = new Array();
        let workbook = new Excel.Workbook();
        let worksheet = workbook.getWorksheet(1);
        const fileName = 'SentQuoteRequest' + dateFormat(new Date(), "yyyymmddHHMMss").toString() + '.xlsx';
        const file = 'C:' + '\\Source\\' + 'mepworkspace\\' + fileName;

        for (let i = 0; i <= data.length; ++i)
            arr[i] = String.fromCharCode(data[i]);
        const bstr = arr.join("");

        const workbook1 = xlsx.read(bstr, {
            type: "binary"
        });
        
        xlsx.writeFile(workbook1, fileName);
        
        workbook = await workbook.xlsx.readFile(file);
        worksheet = await workbook.getWorksheet(1);

        console.log('in function = ' + worksheet.rowCount)
        const row1 = await worksheet.getRow(1).getCell(1).value;
        console.log(row1)
        attachmentInfo.push(worksheet.rowCount, row1);
        return attachmentInfo;
    }
}