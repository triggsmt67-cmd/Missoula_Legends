type StoryPhoto = {
  src: string
  alt: string
  position: string
  aspectRatio: string
  caption: string
  sourceTitle: string
  sourceUrl: string
  credit: string
}

// Research candidates stay in the isolated preview until publication permission
// and original photographers are confirmed. Files are not production assets.
const researchPhotos: Record<string, StoryPhoto> = {
  '93-stop-and-go': {
    src: '/media/lost-missoula-review/93-stop-and-go.jpg',
    alt: 'A black-and-white scan showing the 93 Stop & Go sign, drive-in and a pickup truck. Photograph date unknown.',
    position: '50% 13%',
    aspectRatio: '4 / 3',
    caption: '93 Stop & Go. Photograph date unknown.',
    sourceTitle: 'KYSS FM’s 2016 restaurant retrospective',
    sourceUrl: 'https://kyssfm.com/6-missoula-restaurants-weve-missed-since-they-closed/',
    credit: 'The article credits the “You know you’ve lived in Missoula, MT if…” Facebook group. Original photographer unconfirmed.',
  },
  'tower-pizza': {
    src: '/media/lost-missoula-review/tower-pizza.jpg',
    alt: 'Tower Pizza’s orange Brooks Street building, with its tall entrance sign and round window, pictured in its 2017 closing announcement.',
    position: 'center',
    aspectRatio: '3 / 2',
    caption: 'Tower Pizza on Brooks Street, pictured in its 2017 closing announcement.',
    sourceTitle: 'Alternative Missoula’s February 16, 2017 closing announcement',
    sourceUrl: 'https://alternativemissoula.com/tower-pizzas-last-day-open/',
    credit: 'The article credits Facebook/Towerpizza. Original photographer unconfirmed.',
  },
}

export function getLostStoryPhoto(slug: string): StoryPhoto | undefined {
  if (process.env.LOST_MISSOULA_PREVIEW !== '1') return undefined
  return researchPhotos[slug]
}
