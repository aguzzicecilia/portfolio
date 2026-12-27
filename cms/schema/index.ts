import {defineArrayMember, defineField, defineType} from 'sanity'

// Testo semplice: a capo con Shift+Enter, paragrafo nuovo con Enter. Unica formattazione: i link
const rich = (name: string, styles: {title: string; value: string}[]) => defineType({
  name,
  title: 'Testo',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles,
      lists: [],
      marks: {
        decorators: [],
        annotations: [
          {
            name: 'link',
            title: 'Link',
            type: 'object',
            fields: [
              defineField({
                name: 'href',
                title: 'Indirizzo',
                type: 'url',
                validation: (r) => r.required().uri({scheme: ['http', 'https', 'mailto']}),
              }),
            ],
          },
        ],
      },
    }),
  ],
})
const richText = rich('richText', [{title: 'Testo', value: 'normal'}])
const columnText = rich('columnText', [{title: 'Testo', value: 'normal'}, {title: 'Titoletto', value: 'h2'}])

const video = (name: string, title: string, description: string) =>
  defineField({name, title, type: 'file', description, options: {accept: 'video/mp4'}})

// Una immagine o un video. La copertina si vede finche' il video non parte
const media = defineType({
  name: 'media',
  title: 'Immagine o video',
  type: 'object',
  fieldsets: [{name: 'mobile', title: 'Versione mobile (facoltativa)', options: {collapsible: true, collapsed: true}}],
  fields: [
    defineField({name: 'image', title: 'Immagine', type: 'image', description: 'Con un video, è la copertina.', validation: (r) => r.required()}),
    video('video', 'Video', 'MP4 già compresso, senza audio.'),
    defineField({name: 'imageMobile', title: 'Immagine mobile', type: 'image', fieldset: 'mobile'}),
    {...video('videoMobile', 'Video mobile', 'Serve anche l’immagine mobile come copertina.'), fieldset: 'mobile'},
  ],
  preview: {
    select: {media: 'image', video: 'video.asset._ref'},
    prepare: ({media, video}) => ({title: video ? 'Video' : 'Immagine', media}),
  },
})

// Interruttore: il blocco resta nel pannello ma non si vede sul sito
const hidden = () => defineField({name: 'hidden', title: 'Nascondi', type: 'boolean', initialValue: false, description: 'Acceso: resta qui ma non si vede sul sito.'})
const off = (hidden?: boolean, text?: string) => [hidden && 'NASCOSTO', text].filter(Boolean).join(' · ')

// Spazio sotto al blocco: gli stessi valori delle variabili Figma (desktop / mobile)
const space = (initialValue?: string) =>
  defineField({
    name: 'space',
    title: 'Spazio sotto',
    type: 'string',
    initialValue,
    description: initialValue ? undefined : 'Se non scegli niente vale lo spazio standard.',
    options: {
      list: [
        {title: 'XL, 140 / 120', value: 'XL'},
        {title: 'L, 80 / 60', value: 'L'},
        {title: 'M, 60 / 60', value: 'M'},
        {title: 'S, 10 / 10', value: 'S'},
        {title: 'XS, 5 / 5', value: 'XS'},
        {title: 'Nessuno', value: 'None'},
      ],
    },
  })

const project = defineType({
  name: 'project',
  title: 'Progetto',
  type: 'document',
  groups: [
    {name: 'thumb', title: 'Thumb', default: true},
    {name: 'page', title: 'Pagina'},
  ],
  fields: [
    defineField({name: 'title', title: 'Titolo', type: 'string', group: 'thumb', validation: (r) => r.required()}),
    defineField({name: 'with', title: 'Con chi', type: 'string', group: 'thumb', description: 'Per esempio: With Giga'}),
    defineField({name: 'year', title: 'Anno', type: 'string', group: 'thumb'}),
    defineField({name: 'thumb', title: 'Immagine o video della thumb', type: 'object', group: 'thumb', validation: (r) => r.required(), fields: [
      defineField({name: 'image', title: 'Immagine', type: 'image', description: 'Verticale 4:5. Con un video, è la copertina.', validation: (r) => r.required()}),
      video('video', 'Video', 'MP4 verticale 4:5, largo 720 px, senza audio.'),
    ]}),
    defineField({name: 'url', title: 'Sito esterno', type: 'url', group: 'thumb', description: 'Se c’è, la thumb apre questo sito (Visit website) e non la pagina del progetto.'}),
    defineField({name: 'slug', title: 'Indirizzo della pagina', type: 'slug', group: 'page', options: {source: 'title'}, validation: (r) => r.required()}),
    defineField({name: 'full', title: 'Titolo completo', type: 'string', group: 'page', description: 'In alto nella pagina. Vuoto = uguale al titolo.'}),
    defineField({name: 'tab', title: 'Nome della tab', type: 'string', group: 'page', description: 'Quello che si legge nella scheda del browser. Vuoto = Cecilia Aguzzi – Titolo completo.'}),
    defineField({name: 'heading', title: 'Titolo grande', type: 'text', rows: 3, group: 'page', description: 'Sotto la prima immagine.'}),
    defineField({
      name: 'blocks',
      title: 'Contenuto della pagina',
      type: 'array',
      group: 'page',
      description: 'Vuoto = nessuna pagina. Il primo blocco deve essere un’immagine o un video.',
      validation: (r) => r.custom((list?: {_type: string; hidden?: boolean}[]) => {
        const seen = list?.filter((b) => !b.hidden)
        return !seen?.length || seen[0]._type === 'mediaBlock' || 'Il primo blocco visibile deve essere un’immagine o un video.'
      }),
      of: [
        defineArrayMember({
          name: 'mediaBlock',
          title: 'Immagini e video',
          type: 'object',
          fields: [
            defineField({name: 'size', title: 'Larghezza', type: 'string', initialValue: 'full', options: {layout: 'radio', direction: 'horizontal', list: [{title: 'Piena', value: 'full'}, {title: 'Metà e metà', value: 'half'}]}, validation: (r) => r.required()}),
            defineField({name: 'items', title: 'Immagini e video', type: 'array', of: [{type: 'media'}], validation: (r) => r.required().min(1).max(2)}),
            space(),
            hidden(),
          ],
          preview: {
            select: {size: 'size', media: 'items.0.image', hidden: 'hidden'},
            prepare: ({size, media, hidden}) => ({title: size === 'half' ? 'Metà e metà' : 'Larghezza piena', subtitle: off(hidden), media}),
          },
        }),
        defineArrayMember({
          name: 'textBlock',
          title: 'Testo',
          type: 'object',
          fields: [defineField({name: 'text', title: 'Testo', type: 'richText', validation: (r) => r.required()}), space(), hidden()],
          preview: {select: {title: 'text', hidden: 'hidden'}, prepare: ({title, hidden}) => ({title, subtitle: off(hidden, 'Testo')})},
        }),
      ],
    }),
  ],
  orderings: [{name: 'year', title: 'Anno', by: [{field: 'year', direction: 'desc'}]}],
  preview: {select: {title: 'title', subtitle: 'year', media: 'thumb.image'}},
})

const home = defineType({
  name: 'home',
  title: 'Home',
  type: 'document',
  fields: [
    defineField({
      name: 'blocks',
      title: 'Blocchi',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'gridBlock',
          title: 'Griglia di progetti',
          type: 'object',
          fields: [
            defineField({
              name: 'items',
              title: 'Progetti',
              description: 'Trascina per cambiare l’ordine.',
              type: 'array',
              of: [
                defineArrayMember({
                  name: 'gridItem',
                  type: 'object',
                  fields: [
                    defineField({name: 'project', title: 'Progetto', type: 'reference', to: [{type: 'project'}], validation: (r) => r.required()}),
                    defineField({name: 'size', title: 'Misura', type: 'string', initialValue: 'S', options: {layout: 'radio', direction: 'horizontal', list: [{title: '2 colonne', value: 'S'}, {title: '4 colonne', value: 'M'}]}}),
                    hidden(),
                  ],
                  preview: {
                    select: {title: 'project.title', size: 'size', media: 'project.thumb.image', hidden: 'hidden'},
                    prepare: ({title, size, media, hidden}) => ({title, subtitle: off(hidden, ({S: '2 colonne', M: '4 colonne'} as Record<string, string>)[size ?? 'S']), media}),
                  },
                }),
              ],
            }),
            space('XL'),
            hidden(),
          ],
          preview: {select: {items: 'items', hidden: 'hidden'}, prepare: ({items, hidden}) => ({title: 'Griglia di progetti', subtitle: off(hidden, `${items?.length ?? 0} progetti`)})},
        }),
        defineArrayMember({
          name: 'titleBlock',
          title: 'Titolo',
          type: 'object',
          fields: [
            defineField({name: 'text', title: 'Testo', type: 'string', validation: (r) => r.required()}),
            defineField({name: 'size', title: 'Misura', type: 'string', initialValue: 'L', options: {layout: 'radio', direction: 'horizontal', list: [{title: 'L, 112 centrato', value: 'L'}, {title: 'M, 60 a sinistra', value: 'M'}, {title: 'S, piccolo maiuscolo', value: 'S'}]}}),
            space('S'),
            hidden(),
          ],
          preview: {select: {title: 'text', hidden: 'hidden'}, prepare: ({title, hidden}) => ({title, subtitle: off(hidden, 'Titolo')})},
        }),
        defineArrayMember({
          name: 'columnsBlock',
          title: 'Testi in colonne',
          type: 'object',
          fields: [
            defineField({name: 'count', title: 'Posti usati', type: 'number', initialValue: 2, description: 'Ogni posto è largo 4 colonne su 16. Con 2 si usano il primo e il terzo.', options: {layout: 'radio', direction: 'horizontal', list: [{title: '2', value: 2}, {title: '4', value: 4}]}, validation: (r) => r.required()}),
            defineField({name: 'titleSize', title: 'Titoli delle colonne', type: 'string', initialValue: 'M', options: {layout: 'radio', direction: 'horizontal', list: [{title: 'M, 60 px (24 mobile)', value: 'M'}, {title: 'S, piccolo maiuscolo', value: 'S'}]}}),
            defineField({
              name: 'columns',
              title: 'Colonne',
              type: 'array',
              validation: (r) => r.required().min(1).custom((list, {parent}) => {
                const max = (parent as {count?: number})?.count ?? 2
                return !list || list.length <= max || `Hai scelto ${max} posti: le colonne in più vanno a capo.`
              }).warning(),
              of: [
                defineArrayMember({
                  name: 'column',
                  type: 'object',
                  fields: [
                    defineField({name: 'title', title: 'Titolo', type: 'string', validation: (r) => r.required()}),
                    defineField({name: 'text', title: 'Testo', type: 'columnText', description: 'A capo: Shift+Enter. Nuova voce: Enter. Con lo stile Titoletto apri una sezione nuova nella stessa colonna.'}),
                  ],
                  preview: {select: {title: 'title'}},
                }),
              ],
            }),
            space('XL'),
            hidden(),
          ],
          preview: {select: {a: 'columns.0.title', b: 'columns.1.title', hidden: 'hidden'}, prepare: ({a, b, hidden}) => ({title: [a, b].filter(Boolean).join(', '), subtitle: off(hidden, 'Testi in colonne')})},
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Home'})},
})

const settings = defineType({
  name: 'settings',
  title: 'Impostazioni',
  type: 'document',
  fields: [
    defineField({name: 'name', title: 'Nome', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'now', title: 'In alto a destra', type: 'string', description: 'La parola prima dello studio, per esempio: Currently:'}),
    defineField({name: 'studio', title: 'Studio', type: 'string'}),
    defineField({name: 'studioUrl', title: 'Sito dello studio', type: 'url'}),
    defineField({name: 'email', title: 'Email', type: 'string', validation: (r) => r.required().email()}),
    defineField({name: 'instagram', title: 'Instagram', type: 'string', description: 'Solo il nome, senza @'}),
    defineField({name: 'tab', title: 'Nome della tab, Home', type: 'string', description: 'Quello che si legge nella scheda del browser. Vuoto = Cecilia Aguzzi.'}),
    defineField({name: 'description', title: 'Descrizione del sito', type: 'text', rows: 3, description: 'Una o due frasi. Si legge su Google e sotto il titolo quando condividi il link.', validation: (r) => r.max(160).warning('Meglio restare sotto i 160 caratteri.')}),
    defineField({name: 'favicon', title: 'Favicon', type: 'image', description: 'L’icona nella scheda del browser. Quadrata, 512 × 512 px, PNG.'}),
    defineField({name: 'share', title: 'Social share', type: 'image', description: 'L’immagine che si vede quando condividi il link. 1200 × 630 px, PNG o JPG.'}),
  ],
  preview: {prepare: () => ({title: 'Impostazioni'})},
})

export const types = [home, project, settings, media, richText, columnText]
