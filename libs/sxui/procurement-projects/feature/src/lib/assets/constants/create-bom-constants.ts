import { JobContentsSource } from '@hcworkspace/sxui/procurement-projects/model';

export class CreateBomConstants {
    static readonly costCodes = [
        'Sort Code 1',
        'Sort Code 2',
        'Sort Code 3',
        'Sort Code 4',
        'Sort Code 5',
        'Sort Code 6',
        'Sort Code 7',
        'Sort Code 8',
        'Sort Code 9',
    ];

    static readonly bomFormatList = [
        {displayName: 'Accubid Anywhere', applicationName: 'AccubidAnywhere', source: JobContentsSource.Estimation },
        {displayName: 'Accubid Classic', applicationName: 'AccubidClassic', source: JobContentsSource.Estimation },
        {displayName: 'Autobid', applicationName: 'Autobid', source: JobContentsSource.Estimation},
        {displayName: 'Excel Estimating Download Template', applicationName: 'ExcelEstimatingDownloadTemplate', source: JobContentsSource.Estimation },
        {displayName: 'Contract Master', applicationName: 'ContractMaster', source: JobContentsSource.Estimation},
        {displayName: 'Conest', applicationName: 'Conest', source: JobContentsSource.Estimation },
        {displayName: 'McCormick', applicationName: 'McCormick', source: JobContentsSource.Estimation },
        {displayName: 'Sysque/Fabrication', applicationName: 'Sysque', source: JobContentsSource.Estimation },
        {displayName: 'Excel Model Template', applicationName: 'ExcelModelTemplate', source: JobContentsSource.ModelItem },
        {displayName: 'Excel Fabrication Download Template', applicationName: 'ExcelFabricationDownloadTemplate', source: JobContentsSource.ModelItem }
    ];
}