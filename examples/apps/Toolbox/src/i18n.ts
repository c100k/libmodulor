import type { AppI18n } from '../../../../dist/esm/index.js';

export const I18n = {
    en: {
        uc_DecodeJWT_desc: 'Decode a JWT safely client side.',
        uc_DecodeJWT_i_submit_idle: 'Decode',
        uc_DecodeJWT_i_submit_submitting: 'Decoding',
        uc_ExportAsana_desc: 'Export your Asana tasks and projects.',
        uc_ExportAsana_i_submit_idle: 'Export',
        uc_ExportAsana_i_submit_submitting: 'Exporting',
        uc_GenerateMiscData_desc:
            'Generate misc data used when developing like timestamp, UUIDs, etc.',
        uc_GenerateMiscData_i_submit_idle: 'Generate',
        uc_GenerateMiscData_i_submit_submitting: 'Generating',
        uc_GenerateMiscData_op_0_label: 'Misc',
        uc_GenerateMiscData_op_1_label: 'UUIDs',
        uc_GeocodeAddress_desc:
            'Get the geolocation and Google Maps link for a French address (API adresse).',
        uc_GeocodeAddress_i_submit_idle: 'Geocode',
        uc_GeocodeAddress_i_submit_submitting: 'Geocoding',
        uc_ListLLMModels_desc: 'List the models of an LLM provider.',
        uc_ListLLMModels_i_submit_idle: 'List',
        uc_ListLLMModels_i_submit_submitting: 'Listing',
        uc_PromptLLM_desc:
            'Ask something about sports to an LLM (Anthropic, Mistral, OpenAI, OpenRouter) and get a response back (BYOT (Bring Your Own Token)).',
        uc_PromptLLM_i_submit_idle: 'Send',
        uc_PromptLLM_i_submit_submitting: 'Sending',
        ucif_jwt_label: 'JWT',
        ucif_uuidCount_label: 'UUID count',
    },
} satisfies AppI18n;
