import { useEffect, useState } from 'react'
import Hero from '../components/Hero.jsx'
import BuyAgain from '../components/BuyAgain.jsx'
import Categories from '../components/Categories.jsx'
import MenuBrowser from '../components/MenuBrowser.jsx'
import CategoryModal from '../components/CategoryModal.jsx'
import { useShop } from '../store.jsx'
import { scrollToRoute } from '../router.js'

export default function Home({ route, onBasket }) {
  const { categories } = useShop()
  const [open, setOpen] = useState(null)
  useEffect(() => {
    if (route === 'menu') requestAnimationFrame(() => scrollToRoute('menu'))
  }, [route])
  const category = categories.find((c) => c.id === open)
  return (
    <main id="main">
      <Hero />
      <BuyAgain onBasket={onBasket} />
      <Categories onOpen={setOpen} />
      <section className="section" id="menu" aria-labelledby="menu-title">
        <div className="wrap">
          <h2 id="menu-title" className="h2">
            The Full Menu
          </h2>
          <MenuBrowser />
        </div>
      </section>
      {category && <CategoryModal category={category} onClose={() => setOpen(null)} />}
    </main>
  )
}
