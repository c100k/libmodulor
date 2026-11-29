import { injectable } from 'inversify';

import {
    type UCMain,
    type UCMainInput,
    type UCOutput,
    UCOutputBuilder,
} from '../../../../../dist/esm/index.js';
import type { ListMarketsInput, ListMarketsOPI0 } from './ListMarketsUCD.js';

@injectable()
export class ListMarketsServerMain
    implements UCMain<ListMarketsInput, ListMarketsOPI0>
{
    private static MARKETS: ListMarketsOPI0[] = [
        {
            code: 'NASDAQ',
            id: 'c3e8a1f5-6b2d-4a9c-8e7f-1d4b6a2c9e5f',
            name: 'NASDAQ',
        },
        {
            code: 'NYSE',
            id: '7d2c4b9e-1f3a-4e8b-9c6d-2a5f8e1b3c7d',
            name: 'NYSE',
        },
    ];

    public async exec(
        _input: UCMainInput<ListMarketsInput, ListMarketsOPI0>,
    ): Promise<UCOutput<ListMarketsOPI0>> {
        const ob = new UCOutputBuilder<ListMarketsOPI0>();

        for (const market of ListMarketsServerMain.MARKETS) {
            ob.add(market);
        }

        return ob.get();
    }
}
