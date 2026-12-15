import type { AppI18n } from '../../../../dist/esm/index.js';

export const I18n = {
    en: {
        uc_CreateActivity_i_submit_idle: 'Post',
        uc_CreateActivity_i_submit_submitting: 'Posting',
        uc_CreateActivity_label: 'Create an activity',
        ucif_soundtrackAlbumId_desc:
            'The album you listened to, picked from your albums in the Spotify app',
        ucif_soundtrackAlbumId_label: 'Soundtrack',
        validation_format_NotSeriousTitle: 'Come on ! Use a serious title',
    },
    fr: {
        uc_CreateActivity_i_submit_idle: 'Poster',
        uc_CreateActivity_i_submit_submitting: 'Envoi',
        uc_CreateActivity_label: 'Créer une activité',
        ucif_date_label: 'Date',
        ucif_description_label: 'Description',
        ucif_soundtrackAlbumId_desc:
            "L'album que vous avez écouté, choisi parmi vos albums de l'app Spotify",
        ucif_soundtrackAlbumId_label: 'Album écouté',
        ucif_title_label: 'Titre',
        ucif_type_label: 'Type',
        ucof_id_label: 'Identifiant',
        validation_format_NotSeriousTitle: 'Voyons ! Utilisez un titre sérieux',
    },
} satisfies AppI18n;
