/** Shrinks a camera photo to a small JPEG (longest side 768px) before upload. */
export async function compressImage(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const scale = Math.min(1, 768 / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.naturalWidth * scale)
    canvas.height = Math.round(image.naturalHeight * scale)
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)
    for (const quality of [0.72, 0.55, 0.4]) {
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', quality))
      if (blob && blob.size <= 600_000) return blob
    }
    throw new Error('too large')
  } catch {
    throw new Error('That photo could not be read. Try taking it again.')
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function uploadPhoto(path: string, file: File) {
  const body = await compressImage(file)
  const res = await fetch(`/api${path}`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body }).catch(() => null)
  if (!res?.ok) throw new Error((await res?.json().catch(() => null))?.error ?? 'The photo didn’t upload. Try again.')
}
