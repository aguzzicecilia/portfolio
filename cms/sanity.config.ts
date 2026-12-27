import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {types} from './schema'

// Pagine uniche: non si duplicano e non si cancellano
const singles = ['home', 'settings']

export default defineConfig({
  title: 'Cecilia Aguzzi portfolio',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID!,
  dataset: 'production',
  plugins: [
    structureTool({
      title: 'Contenuti',
      structure: (S) =>
        S.list()
          .title('Contenuti')
          .items([
            S.listItem().id('home').title('Home').child(S.document().schemaType('home').documentId('home').title('Home')),
            S.documentTypeListItem('project').title('Progetti'),
            S.divider(),
            S.listItem().id('settings').title('Impostazioni').child(S.document().schemaType('settings').documentId('settings').title('Impostazioni')),
          ]),
    }),
  ],
  schema: {types, templates: (list) => list.filter((t) => !singles.includes(t.schemaType))},
  document: {
    actions: (list, {schemaType}) =>
      singles.includes(schemaType) ? list.filter(({action}) => !['duplicate', 'delete', 'unpublish'].includes(action ?? '')) : list,
  },
})
