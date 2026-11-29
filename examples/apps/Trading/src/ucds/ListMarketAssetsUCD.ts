import {
    AuthenticatedUCPolicy,
    type CompanyName,
    SendClientMain,
    TCompanyName,
    type UCDef,
    type UCInput,
    type UCInputFieldValue,
    type UCOPIBase,
} from '../../../../../dist/esm/index.js';
import { type ISIN, TISIN } from '../lib/TISIN.js';
import { type Market, TMarket } from '../lib/TMarket.js';
import { Manifest } from '../manifest.js';
import { ListMarketAssetsServerMain } from './ListMarketAssetsServerMain.js';

export interface ListMarketAssetsInput extends UCInput {
    market: UCInputFieldValue<Market>;
}

export interface ListMarketAssetsOPI0 extends UCOPIBase {
    isin: ISIN;
    name: CompanyName;
}

export const ListMarketAssetsUCD: UCDef<
    ListMarketAssetsInput,
    ListMarketAssetsOPI0
> = {
    io: {
        i: {
            fields: {
                market: {
                    type: new TMarket(),
                },
            },
        },
        o: {
            parts: {
                _0: {
                    fields: {
                        isin: {
                            type: new TISIN(),
                        },
                        name: {
                            type: new TCompanyName(),
                        },
                    },
                },
            },
        },
    },
    lifecycle: {
        client: {
            main: SendClientMain,
            policy: AuthenticatedUCPolicy,
        },
        server: {
            main: ListMarketAssetsServerMain,
            policy: AuthenticatedUCPolicy,
        },
    },
    metadata: Manifest.ucReg.ListMarketAssets,
};
