import { createBrowserRouter, RouterProvider } from 'react-router'
import { StoreLayout } from './components/StoreLayout'
import { LanguageProvider } from './i18n/LanguageContext'
import { CartPage } from './pages/CartPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { HomePage } from './pages/HomePage'
import { OrderConfirmPage } from './pages/OrderConfirmPage'
import { ProductPage } from './pages/ProductPage'
import { ShopPage } from './pages/ShopPage'
import { TrackOrderPage } from './pages/TrackOrderPage'
import { AdminLayout } from './pages/admin/AdminLayout'
import { AdminLoginPage, WorkerLoginPage } from './pages/admin/AdminLoginPage'
import { LoginChoicePage } from './pages/LoginChoicePage'
import { DashboardPage } from './pages/admin/DashboardPage'
import { InventoryPage } from './pages/admin/InventoryPage'
import { OrdersAdminPage } from './pages/admin/OrdersAdminPage'
import { ProductsAdminPage } from './pages/admin/ProductsAdminPage'
import { SettingsAdminPage } from './pages/admin/SettingsAdminPage'
import { ShopSalePage } from './pages/admin/ShopSalePage'
import { StaffAdminPage } from './pages/admin/StaffAdminPage'
import { WorkerLayout } from './pages/worker/WorkerLayout'
import { WorkerResultsPage } from './pages/worker/WorkerResultsPage'
import { ShopProvider } from './store/ShopContext'

const router = createBrowserRouter([
  {
    path: '/',
    Component: StoreLayout,
    children: [
      { index: true, Component: HomePage },
      { path: 'shop', Component: ShopPage },
      { path: 'product/:productId', Component: ProductPage },
      { path: 'cart', Component: CartPage },
      { path: 'checkout', Component: CheckoutPage },
      { path: 'order/:orderId', Component: OrderConfirmPage },
      { path: 'track', Component: TrackOrderPage },
      { path: 'login', Component: LoginChoicePage },
      { path: 'admin/login', Component: AdminLoginPage },
      { path: 'worker/login', Component: WorkerLoginPage },
      {
        path: 'admin',
        Component: AdminLayout,
        children: [
          { index: true, Component: DashboardPage },
          { path: 'products', Component: ProductsAdminPage },
          { path: 'inventory', Component: InventoryPage },
          { path: 'orders', Component: OrdersAdminPage },
          { path: 'shop-sale', Component: ShopSalePage },
          { path: 'staff', Component: StaffAdminPage },
          { path: 'settings', Component: SettingsAdminPage },
        ],
      },
      {
        path: 'worker',
        Component: WorkerLayout,
        children: [{ index: true, Component: WorkerResultsPage }],
      },
    ],
  },
])

export default function App() {
  return (
    <LanguageProvider>
      <ShopProvider>
        <RouterProvider router={router} />
      </ShopProvider>
    </LanguageProvider>
  )
}
