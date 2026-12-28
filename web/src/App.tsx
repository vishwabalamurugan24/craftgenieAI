import { Routes, Route } from 'react-router-dom'
import Language from './pages/Language.tsx'
import Welcome from './pages/Welcome.tsx'
import Home from './pages/Home.tsx'
import Snap from './pages/Snap.tsx'
import Speak from './pages/Speak.tsx'
import Price from './pages/Price.tsx'
import Review from './pages/Review.tsx'
import Publish from './pages/Publish.tsx'
import Marketplace from './pages/Marketplace.tsx'
import ProductDetail from './pages/ProductDetail.tsx'
import Cart from './pages/Cart.tsx'
import Checkout from './pages/Checkout.tsx'
import Orders from './pages/Orders.tsx'
import Profile from './pages/Profile.tsx'
import MyProducts from './pages/MyProducts.tsx'
import Auth from './pages/Auth.tsx'
import MinionGuide from './components/MinionGuide.tsx'
import { LangProvider } from './lib/i18n'

export default function App() {
  return (
    <LangProvider>
      <>
        <Routes>
        <Route path="/" element={<Language />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/home" element={<Home />} />
        <Route path="/snap" element={<Snap />} />
        <Route path="/speak" element={<Speak />} />
        <Route path="/price" element={<Price />} />
        <Route path="/review" element={<Review />} />
        <Route path="/publish" element={<Publish />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/my-products" element={<MyProducts />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="*" element={<Language />} />
      </Routes>
      <MinionGuide />
      </>
    </LangProvider>
  )
}
