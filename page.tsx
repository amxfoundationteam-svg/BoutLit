import Link from 'next/link'

const CATEGORIES = [
  { name: 'Apparel & Clothing', emoji: '👗' },
  { name: 'Footwear & Shoes', emoji: '👟' },
  { name: 'Accessories & Jewelry', emoji: '💍' },
  { name: 'Beauty & Personal Care', emoji: '💄' },
  { name: 'Health & Wellness', emoji: '💊' },
  { name: 'Electronics & Gadgets', emoji: '📱' },
  { name: 'Home & Kitchen', emoji: '🏠' },
  { name: 'Furniture & Home Decor', emoji: '🛋️' },
  { name: 'Pet Supplies', emoji: '🐾' },
  { name: 'Toys & Games', emoji: '🧸' },
  { name: 'Books & Media', emoji: '📚' },
  { name: 'Sports & Outdoors', emoji: '⚽' },
  { name: 'Automotive', emoji: '🚗' },
  { name: 'Baby & Kids', emoji: '👶' },
  { name: 'Groceries & Food', emoji: '🛒' },
  { name: 'Beverages & Snacks', emoji: '🥤' },
  { name: 'Office Supplies', emoji: '📎' },
  { name: 'Tools & Home Improvement', emoji: '🔧' },
  { name: 'Garden & Outdoor', emoji: '🌱' },
  { name: 'Luggage & Travel', emoji: '🧳' },
  { name: 'Holiday Collections', emoji: '🎄' },
  { name: 'Digital Products', emoji: '💻' },
  { name: 'Subscriptions', emoji: '🔔' },
  { name: 'Gift Cards', emoji: '🎁' },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Spacer for fixed navbar */}
      <div className="h-20" />

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-red-600 via-red-500 to-orange-500 text-white min-h-[420px] flex items-center">
          {/* Background pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-10 right-10 w-64 h-64 rounded-full bg-white" />
            <div className="absolute bottom-10 right-32 w-32 h-32 rounded-full bg-white" />
            <div className="absolute top-32 right-56 w-16 h-16 rounded-full bg-white" />
          </div>

          <div className="relative z-10 max-w-2xl px-10 py-12">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-sm font-semibold mb-6">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse inline-block" />
              LIVE NOW
            </div>
            <h1 className="text-5xl font-extrabold leading-tight">
              Shop Live.<br />Earn Back.
            </h1>
            <p className="mt-4 text-lg text-white/90 max-w-md">
              Watch live streams, discover products, and earn <strong>15% cashback</strong> automatically on every purchase. No codes. No clipping.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/feed" className="rounded-full bg-white text-red-600 px-6 py-3 font-bold hover:bg-red-50 transition-colors shadow-lg">
                Watch Live Now
              </Link>
              <Link href="/register" className="rounded-full bg-white/20 border border-white/40 text-white px-6 py-3 font-bold hover:bg-white/30 transition-colors">
                Sign Up Free
              </Link>
            </div>
          </div>

          {/* Right side decoration */}
          <div className="absolute right-0 bottom-0 top-0 w-80 hidden lg:flex items-end pb-8 pr-10 justify-end">
            <div className="grid grid-cols-2 gap-3 rotate-3">
              {['👗', '📱', '💍', '👟'].map((e, i) => (
                <div key={i} className="w-24 h-24 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-4xl shadow-lg">
                  {e}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="mx-auto max-w-7xl px-4 py-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5 text-center">
            <p className="text-3xl font-extrabold text-red-600">24</p>
            <p className="text-sm text-gray-500 font-medium mt-1">Categories</p>
          </div>
          <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5 text-center">
            <p className="text-3xl font-extrabold text-red-600">Live</p>
            <p className="text-sm text-gray-500 font-medium mt-1">Streams Now</p>
          </div>
          <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5 text-center">
            <p className="text-3xl font-extrabold text-red-600">15%</p>
            <p className="text-sm text-gray-500 font-medium mt-1">Cash Back</p>
          </div>
        </div>
      </section>

      {/* Top Categories */}
      <section className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-extrabold text-gray-900">Top Categories</h2>
          <Link href="/browse" className="text-sm font-semibold text-red-600 hover:underline">See all 24 →</Link>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-3">
          {CATEGORIES.slice(0, 8).map((cat) => (
            <Link
              key={cat.name}
              href={`/browse?category=${encodeURIComponent(cat.name)}`}
              className="flex flex-col items-center gap-2 rounded-2xl bg-white border border-gray-100 shadow-sm p-3 hover:border-red-300 hover:shadow-md transition-all group"
            >
              <span className="text-2xl">{cat.emoji}</span>
              <span className="text-xs font-medium text-gray-600 text-center leading-tight group-hover:text-red-600">{cat.name.split(' ')[0]}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Live Programs Section */}
      <section className="mx-auto max-w-7xl px-4 pb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-extrabold text-gray-900">Live Programs</h2>
          <Link href="/feed" className="text-sm font-semibold text-red-600 hover:underline">View all →</Link>
        </div>
        <LiveProgramsPreview />
      </section>

      {/* Cashback Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-12">
        <div className="rounded-3xl bg-gray-900 text-white p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-extrabold">How cashback works</h3>
            <p className="text-gray-400 mt-2 max-w-sm">Every time you buy during a live stream, 15% of your purchase is automatically credited to your BoutLit wallet — no action needed.</p>
          </div>
          <div className="flex gap-4 flex-shrink-0">
            <div className="text-center">
              <p className="text-3xl font-extrabold text-red-500">80%</p>
              <p className="text-xs text-gray-400 mt-1">goes to seller</p>
            </div>
            <div className="w-px bg-gray-700" />
            <div className="text-center">
              <p className="text-3xl font-extrabold text-green-400">15%</p>
              <p className="text-xs text-gray-400 mt-1">back to you</p>
            </div>
            <div className="w-px bg-gray-700" />
            <div className="text-center">
              <p className="text-3xl font-extrabold text-gray-400">5%</p>
              <p className="text-xs text-gray-400 mt-1">platform fee</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function LiveProgramsPreview() {
  const placeholders = [
    { title: 'Summer Fashion Haul', seller: 'StyleWithSara', category: 'Apparel & Clothing', emoji: '👗' },
    { title: 'Tech Deals Live', seller: 'GadgetGuru', category: 'Electronics & Gadgets', emoji: '📱' },
    { title: 'Beauty Unboxing', seller: 'GlowUp', category: 'Beauty & Personal Care', emoji: '💄' },
    { title: 'Sneaker Drop', seller: 'KickzKing', category: 'Footwear & Shoes', emoji: '👟' },
  ]

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {placeholders.map((p, i) => (
        <Link key={i} href="/feed" className="group rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden hover:shadow-md hover:border-red-200 transition-all">
          <div className="aspect-video bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center text-5xl relative">
            {p.emoji}
            <span className="absolute top-2 left-2 rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white animate-pulse">LIVE</span>
          </div>
          <div className="p-4">
            <p className="font-semibold text-gray-800 truncate group-hover:text-red-600">{p.title}</p>
            <p className="text-sm text-gray-500 mt-0.5">{p.seller}</p>
            <p className="text-xs text-red-500 font-medium mt-2">{p.category}</p>
          </div>
        </Link>
      ))}
    </div>
  )
}
