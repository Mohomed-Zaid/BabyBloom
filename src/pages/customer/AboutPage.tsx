import React from 'react'
import { Link } from 'react-router-dom'
import { Heart, Sparkles, ShieldCheck, Leaf, Smile, ArrowRight } from 'lucide-react'
import { Button } from '../../components/common/Button'

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-16 sm:space-y-24 py-8 sm:py-12">
      {/* Editorial Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-100 text-rose-700 text-xs font-semibold shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Our Origin & Philosophy</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 leading-tight">
            Little Moments Bloom With{' '}
            <span className="text-rose-500 italic">Tender Care</span>
          </h1>
          <p className="text-base sm:text-lg text-gray-600 leading-relaxed font-normal">
            Baby Bloom was founded on a simple motherly desire: to bring gentle, aesthetically calming,
            and 100% baby-safe nursery essentials into Sri Lankan homes.
          </p>
        </div>

        {/* Hero Image Showcase */}
        <div className="mt-12 rounded-3xl overflow-hidden shadow-lg border border-rose-100 aspect-21/9 max-h-[460px] relative">
          <img
            src="https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=1600&q=80"
            alt="Baby Bloom Nursery Atmosphere"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900/40 via-transparent to-transparent flex items-end p-6 sm:p-10">
            <p className="text-white text-xs sm:text-sm font-medium tracking-wide">
              Baby Bloom Colombo Flagship Studio & Nursery Design Lounge
            </p>
          </div>
        </div>
      </section>

      {/* Brand Story Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-6 space-y-5">
            <span className="text-xs font-bold uppercase tracking-widest text-rose-500">
              The Journey
            </span>
            <h2 className="font-serif text-3xl font-bold text-gray-900 leading-snug">
              Born from a Mother&apos;s Search for Uncompromising Gentleness
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              When our founder welcomed her first baby in Colombo, she struggled to find nursery goods
              that combined timeless heirloom aesthetics with rigorously verified organic certifications.
              Too many commercial items contained synthetic dyes, loud plastic electronics, or scratchy fibers.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              In 2023, <strong>Baby Bloom</strong> was established to change that narrative. We work
              closely with certified organic weavers and sustainable European beechwood artisans to curate
              pieces that honor a baby&apos;s natural sensory rhythms.
            </p>
            <div className="pt-2">
              <div className="font-serif italic text-rose-600 text-lg">
                &ldquo;Because the quietest moments hold our greatest love.&rdquo;
              </div>
              <div className="text-xs text-gray-400 mt-1">
                — Amaara Senanayake, Founder & Creative Director
              </div>
            </div>
          </div>

          <div className="md:col-span-6">
            <div className="relative bg-amber-50 rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm space-y-4">
              <div className="aspect-4/3 rounded-2xl overflow-hidden shadow-xs">
                <img
                  src="https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80"
                  alt="Sustainable Natural Beechwood Toys"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-xs text-gray-600 italic text-center">
                Every toy is hand-finished with organic mineral oils and tested for zero splintering.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Store Values Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-8 sm:p-14 border border-rose-100 shadow-xs">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-xs uppercase font-bold text-rose-500 tracking-wider">
              Core Principles
            </span>
            <h2 className="font-serif text-3xl font-bold text-gray-900">
              The Four Pillars of Baby Bloom
            </h2>
            <p className="text-sm text-gray-600">
              These fundamental values guide every product we select, test, and ship.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3 p-6 rounded-2xl bg-rose-50/50 border border-rose-100/60">
              <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-gray-900 text-base">Gentle Safety First</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Zero harmful chemicals, BPA, PVC, phthalates, or chemical flame retardants. Thoroughly
                lab-tested for peace of mind.
              </p>
            </div>

            <div className="space-y-3 p-6 rounded-2xl bg-amber-50/50 border border-amber-100/60">
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Leaf className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-gray-900 text-base">Sustainable & Organic</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                We champion GOTS certified organic combed cotton, bamboo viscose, and FSC-certified natural
                beechwood and maple.
              </p>
            </div>

            <div className="space-y-3 p-6 rounded-2xl bg-rose-50/50 border border-rose-100/60">
              <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <Smile className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-gray-900 text-base">Joy in Every Milestone</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Montessori-aligned developmental tools that empower cognitive curiosity, fine motor
                dexterity, and peaceful sleep routines.
              </p>
            </div>

            <div className="space-y-3 p-6 rounded-2xl bg-amber-50/50 border border-amber-100/60">
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-gray-900 text-base">Island-wide Family Trust</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                From Jaffna to Galle, we deliver tender care with personal gift packaging, dedicated
                WhatsApp support, and easy exchanges.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quote & CTA Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <div className="w-16 h-16 rounded-full overflow-hidden border border-rose-200/80 shadow-xs mx-auto bg-white">
          <img
            src="/babybloom-logo.jpeg"
            alt="Baby Bloom Brand"
            className="w-full h-full object-cover"
          />
        </div>
        <blockquote className="font-serif text-2xl sm:text-3xl text-gray-800 leading-relaxed">
          &ldquo;When a baby blooms, a family transforms. We are profoundly honored to be a tiny part of
          your little one&apos;s sweetest memories.&rdquo;
        </blockquote>
        <div className="pt-2">
          <Link to="/shop">
            <Button size="lg" variant="primary" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Explore the Nursery Boutique
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
