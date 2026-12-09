import { useState } from 'react'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import Page from './components/Page.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import { CartCheckout } from './components/PaymentModal.jsx'
import Home from './pages/Home.jsx'
import Catering from './pages/Catering.jsx'
import Contact from './pages/Contact.jsx'
import { Faq, Privacy, StoreLocation, Terms } from './pages/Info.jsx'
import { useRoute } from './router.js'
import { useShop } from './store.jsx'

const PAGES = {
  catering: ['Catering Packages', <Catering />, true],
  contact: ['Contact', <Contact />],
  location: ['Store Location', <StoreLocation />],
  terms: ['Terms of Use', <Terms />],
  faq: ['FAQ', <Faq />],
  privacy: ['Privacy Policy', <Privacy />],
}

export default function App() {
  const { toast } = useShop()
  const route = useRoute()
  const [cartOpen, setCartOpen] = useState(false)
  const [checkout, setCheckout] = useState(false)

  const page = PAGES[route]

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header route={page || route === 'menu' ? route : 'home'} onBasket={() => setCartOpen(true)} />
      {page ? (
        <Page title={page[0]} wide={page[2]}>
          {page[1]}
        </Page>
      ) : (
        <Home route={route} onBasket={() => setCartOpen(true)} />
      )}
      <Footer />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false)
          setCheckout(true)
        }}
      />
      {checkout && <CartCheckout onClose={() => setCheckout(false)} />}

      <div className="toast-region" role="status" aria-live="polite">
        {toast && (
          <p className="toast" key={toast.key}>
            {toast.text}
          </p>
        )}
      </div>
    </>
  )
}
