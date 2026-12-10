import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { Footer } from '../../../../components/Footer'
import { Navbar } from '../../../../components/Navbar'
import { getErrorMessage } from '../../../auth/api/auth.api'
import { Field } from '../../../auth/components/Field'
import { FormAlert } from '../../../auth/components/FormAlert'
import { SubmitButton } from '../../../auth/components/SubmitButton'
import { ImageUpload } from '../../components/ImageUpload'
import { useProduct } from '../../hooks/useProduct'

interface ProductForm {
  title: string
  description: string
  priceAmount: string
}

type FormErrors = Partial<Record<keyof ProductForm | 'images', string>>

const initialForm: ProductForm = { title: '', description: '', priceAmount: '' }

function validate(form: ProductForm, images: File[]): FormErrors {
  const errors: FormErrors = {}
  const price = Number(form.priceAmount)

  if (!form.title.trim()) errors.title = 'Enter a title'
  if (!form.description.trim()) errors.description = 'Enter a description'

  if (!form.priceAmount.trim()) errors.priceAmount = 'Enter a price'
  else if (!Number.isFinite(price) || price < 0) errors.priceAmount = 'Use a number, 0 or more'

  if (images.length === 0) errors.images = 'Add at least one image'

  return errors
}

function CreateProduct() {
  const { handleCreateProduct } = useProduct()

  const [form, setForm] = useState<ProductForm>(initialForm)
  const [images, setImages] = useState<File[]>([])
  const [errors, setErrors] = useState<FormErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [created, setCreated] = useState('') // title of the product just saved
  const [loading, setLoading] = useState(false)

  const handleChange = (name: keyof ProductForm, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    setCreated('')
  }

  const handleImagesChange = (files: File[]) => {
    setImages(files)
    setErrors((prev) => ({ ...prev, images: undefined }))
    setCreated('')
  }

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setServerError(null)
    setCreated('')

    const nextErrors = validate(form, images)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const formData = new FormData()
    formData.append('title', form.title.trim())
    formData.append('description', form.description.trim())
    formData.append('priceAmount', form.priceAmount.trim())
    formData.append('priceCurrency', 'USD')
    images.forEach((image) => formData.append('images', image))

    setLoading(true)
    try {
      const product = await handleCreateProduct(formData)
      setForm(initialForm)
      setImages([])
      setCreated(product.title)
    } catch (err) {
      setServerError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-cream">
      <Navbar />

      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-14 lg:py-20">
        <h1 className="font-display text-4xl font-medium text-ink md:text-5xl">Add a product</h1>

        <form onSubmit={handleSubmit} noValidate className="mt-10 space-y-8">
          <Field
            label="Title"
            name="title"
            placeholder="Relaxed linen shirt"
            value={form.title}
            error={errors.title}
            onChange={handleChange}
          />

          <div>
            <label htmlFor="description" className="block text-[13px] font-medium tracking-[0.02em] text-ink">
              Description
            </label>
            <textarea
              id="description"
              rows={4}
              value={form.description}
              placeholder="Fabric, fit and care"
              onChange={(e) => handleChange('description', e.target.value)}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'description-error' : undefined}
              className={`mt-1.5 w-full resize-y border-0 border-b bg-transparent px-0 py-2.5 text-[15px] text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-gold-600 ${errors.description ? 'border-red-700' : 'border-ink-muted/70 hover:border-ink'}`}
            />
            {errors.description && (
              <p id="description-error" className="mt-1.5 text-[13px] text-red-700">
                {errors.description}
              </p>
            )}
          </div>

          <Field
            label="Price (USD)"
            name="priceAmount"
            inputMode="decimal"
            placeholder="49.00"
            value={form.priceAmount}
            error={errors.priceAmount}
            onChange={handleChange}
          />

          <ImageUpload files={images} onChange={handleImagesChange} error={errors.images} />

          <FormAlert message={serverError} />

          {created && (
            <p role="status" className="border-l-2 border-gold-600 bg-champagne/60 py-2.5 pl-3.5 pr-3 text-[13px] text-ink">
              “{created}” was added.
            </p>
          )}

          <SubmitButton label="Add product" loadingLabel="Uploading" loading={loading} />
        </form>
      </main>

      <Footer />
    </div>
  )
}

export default CreateProduct
