import { injectable } from 'inversify';

import {
    type UCMain,
    type UCMainInput,
    type UCOutput,
    UCOutputBuilder,
} from '../../../../../dist/esm/index.js';
import type { Market } from '../lib/TMarket.js';
import type {
    ListMarketAssetsInput,
    ListMarketAssetsOPI0,
} from './ListMarketAssetsUCD.js';

@injectable()
export class ListMarketAssetsServerMain
    implements UCMain<ListMarketAssetsInput, ListMarketAssetsOPI0>
{
    private static ASSETS: Record<Market, ListMarketAssetsOPI0[]> = {
        NASDAQ: [
            {
                id: '398cddf7-ece9-4b83-b44e-3c1a080384f7',
                isin: 'US02079K3059',
                name: 'Alphabet',
            },
            {
                id: '52dc5e35-997c-41aa-832a-898752df286c',
                isin: 'US0231351067',
                name: 'Amazon',
            },
            {
                id: 'f4a7e14d-3c05-46df-9d52-4ab2a90060c2',
                isin: 'US0378331005',
                name: 'Apple',
            },
            {
                id: 'b0997524-d988-4c15-82da-e38dbb411f84',
                isin: 'US30303M1027',
                name: 'Meta Platforms',
            },
            {
                id: '68d2a12d-e1ce-437f-8418-ec9b783438be',
                isin: 'US5949181045',
                name: 'Microsoft',
            },
            {
                id: 'ea59c21c-4cfc-459c-b2be-8fdda4a7c65c',
                isin: 'US67066G1040',
                name: 'NVIDIA',
            },
            {
                id: 'b94f3c8a-df9d-4d1b-8acf-f06aa4040fe7',
                isin: 'US88160R1014',
                name: 'Tesla',
            },
        ],
        NYSE: [
            {
                id: '5a1e9c3b-8d2f-4b7a-a6e4-3f9c1d8b2e6a',
                isin: 'US0846707026',
                name: 'Berkshire Hathaway',
            },
            {
                id: 'e4b7d2a9-3c6f-4e1b-8a5d-9f2c7e4b1a3d',
                isin: 'US1912161007',
                name: 'Coca-Cola',
            },
            {
                id: '9c2f5e8a-1b4d-4c7e-b3a6-6d9f2c5e8b1a',
                isin: 'US30231G1022',
                name: 'ExxonMobil',
            },
            {
                id: '2d8b4f1e-7a3c-4e9b-a5d2-8c1f4b7e3a9d',
                isin: 'US46625H1005',
                name: 'JPMorgan Chase',
            },
            {
                id: 'b6e3a9d2-4f7c-4a1e-9d8b-5c2e7a4f1b6d',
                isin: 'US4781601046',
                name: 'Johnson & Johnson',
            },
            {
                id: '3f9a6c2d-8e1b-4d5a-b7c4-1e6d9a3f8c2b',
                isin: 'US7427181091',
                name: 'Procter & Gamble',
            },
            {
                id: 'a8d1f4b7-2c5e-4b9a-8e3d-7f1a4c8d2e5b',
                isin: 'US92826C8394',
                name: 'Visa',
            },
        ],
    };

    public async exec({
        uc,
    }: UCMainInput<ListMarketAssetsInput, ListMarketAssetsOPI0>): Promise<
        UCOutput<ListMarketAssetsOPI0>
    > {
        const market = uc.reqVal0('market');

        const ob = new UCOutputBuilder<ListMarketAssetsOPI0>();

        for (const asset of ListMarketAssetsServerMain.ASSETS[market] ?? []) {
            ob.add(asset);
        }

        return ob.get();
    }
}
