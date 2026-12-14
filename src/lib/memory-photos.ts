import sharp from 'sharp'

export const MEMORY_PHOTO_LIMIT = 3
export const MEMORY_PHOTO_BYTES = 3 * 1024 * 1024
export type MemoryPhoto = { data: string; caption: string; credit: string }

export async function prepareMemoryPhotos(form: FormData): Promise<MemoryPhoto[]> {
  const files = form.getAll('photos').filter((item): item is File => typeof item !== 'string')
  if (files.length > MEMORY_PHOTO_LIMIT || files.reduce((sum, file) => sum + file.size, 0) > MEMORY_PHOTO_BYTES) throw new Error('Choose up to 3 photos, totaling no more than 3 MB.')
  if (!files.length) return []
  if (form.get('photoPermission') !== 'on') throw new Error('Please confirm you have permission to share these photos.')
  return Promise.all(files.map(async (file, index) => {
    if (!file.size) throw new Error('One photo is empty. Please choose a valid image.')
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Photos must be JPG, PNG or WebP images.')
    const caption = String(form.get(`photoCaption-${index}`) || '').trim()
    const credit = String(form.get(`photoCredit-${index}`) || '').trim()
    if (!caption || caption.length > 500 || !credit || credit.length > 160) throw new Error('Add a caption and photo credit for each photo (up to 500 and 160 characters).')
    try {
      const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40000000, animated: false })
      const metadata = await image.metadata()
      if (!['jpeg', 'png', 'webp'].includes(metadata.format || '') || (metadata.pages || 1) > 1) throw new Error('Unsupported image')
      // Re-encoding removes embedded EXIF/location data and bounds stored size.
      const data = await image.rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer()
      if (data.length > 1024 * 1024) throw new Error('Image too large')
      return { data: data.toString('base64'), caption, credit }
    } catch {
      throw new Error('One photo could not be read. Please use a smaller, valid JPG, PNG or WebP image.')
    }
  }))
}

export function memoryPhotoMetadata(value: unknown): { caption: string; credit: string }[] {
  if (!Array.isArray(value)) return []
  return value.slice(0, MEMORY_PHOTO_LIMIT).filter((p): p is { caption: string; credit: string } => !!p && typeof p.caption === 'string' && typeof p.credit === 'string')
}
