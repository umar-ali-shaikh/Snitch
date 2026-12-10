import { useEffect, useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Plus, X } from '@phosphor-icons/react'

// Same limits as the backend's upload.middleware.ts
const MAX_IMAGES = 7
const MAX_SIZE = 5 * 1024 * 1024 // 5 MB

interface ImageUploadProps {
  files: File[]
  onChange: (files: File[]) => void
  error?: string
}

/** Pick up to 7 product images, with previews. */
export function ImageUpload({ files, onChange, error }: ImageUploadProps) {
  const [pickError, setPickError] = useState('')

  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files])

  // Free the preview URLs when the list changes or the page closes
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews])

  const handlePick = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? [])
    e.target.value = '' // lets the same file be picked again after removing it

    const valid = picked.filter((file) => file.type.startsWith('image/') && file.size <= MAX_SIZE)
    const room = MAX_IMAGES - files.length

    if (valid.length < picked.length) setPickError('Only images of 5 MB or less can be added')
    else if (valid.length > room) setPickError(`You can add up to ${MAX_IMAGES} images`)
    else setPickError('')

    onChange([...files, ...valid.slice(0, room)])
  }

  const remove = (index: number) => {
    setPickError('')
    onChange(files.filter((_, i) => i !== index))
  }

  const message = pickError || error

  return (
    <fieldset>
      <legend className="text-[13px] font-medium tracking-[0.02em] text-ink">
        Images ({files.length}/{MAX_IMAGES})
      </legend>

      <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
        {files.map((file, index) => (
          <li key={previews[index]} className="relative aspect-[3/4] bg-champagne">
            <img src={previews[index]} alt={file.name} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => remove(index)}
              aria-label={`Remove ${file.name}`}
              className="absolute right-1.5 top-1.5 bg-ink p-1 text-cream transition-colors hover:bg-gold-600"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </li>
        ))}

        {files.length < MAX_IMAGES && (
          <li className="aspect-[3/4]">
            <label className="flex h-full cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-ink-muted/70 text-[13px] text-ink-muted transition-colors hover:border-ink hover:text-ink has-focus-visible:outline-2 has-focus-visible:outline-gold-600">
              <Plus size={18} aria-hidden="true" />
              Add images
              <input type="file" accept="image/*" multiple onChange={handlePick} className="sr-only" />
            </label>
          </li>
        )}
      </ul>

      {message && (
        <p role="alert" className="mt-1.5 text-[13px] text-red-700">
          {message}
        </p>
      )}
    </fieldset>
  )
}
