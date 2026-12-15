import type { OptionsOpts, UUID } from '../../../../../dist/esm/index.js';
import { Manifest } from '../manifest.js';
import { ListAlbumsUCD } from '../ucds/ListAlbumsUCD.js';
import type { AlbumOPI0 } from './album.js';

export const ALBUM_OPTIONS = {
    fromUC: {
        app: Manifest,
        map: ({ id, name }) => ({ label: name?.toString() ?? id, value: id }),
        ucd: ListAlbumsUCD,
    },
} satisfies OptionsOpts<UUID, AlbumOPI0>;
