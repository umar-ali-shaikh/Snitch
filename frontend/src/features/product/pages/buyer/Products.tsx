// Buyer: browse all products
import { Footer } from '../../../../components/Footer'
import { Navbar } from '../../../../components/Navbar'

function Products() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-cream">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-14 lg:px-10 lg:py-20">
        <h1 className="font-display text-4xl font-medium text-ink md:text-5xl">Products</h1>
        <p className="mt-4 text-[15px] text-ink-muted">Nothing to show yet.</p>
      </main>

      <Footer />
    </div>
  )
}

export default Products
