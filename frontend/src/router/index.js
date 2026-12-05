import { isMaintenancePage } from '../utils/maintenance'
import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Login from '../views/Login.vue'
import AdminLogin from '../views/AdminLogin.vue'
import AdminResetPassword from '../views/AdminResetPassword.vue'
import ProfileComplete from '../views/ProfileComplete.vue'
import MemberCenter from '../views/MemberCenter.vue'
import Products from '../views/Products.vue'
import Cart from '../views/Cart.vue'
import Checkout from '../views/Checkout.vue'
import PortfolioCategory from '../views/PortfolioCategory.vue'
import ProjectDetail from '../views/ProjectDetail.vue'
import Booking from '../views/Booking.vue'
import PrivacyPolicy from '../views/PrivacyPolicy.vue'
import TermsOfService from '../views/TermsOfService.vue'
import AdminDashboard from '../views/admin/Dashboard.vue'
import AdminBookings from '../views/admin/Bookings.vue'
import AdminMembers from '../views/admin/Members.vue'
import AdminAnnouncements from '../views/admin/Announcements.vue'
import AdminPortfolio from '../views/admin/Portfolio.vue'
import AdminProducts from '../views/admin/Products.vue'
import AdminOrders from '../views/admin/Orders.vue'
import AdminWorkOrders from '../views/admin/WorkOrders.vue'
import AdminWorkOrderReviews from '../views/admin/WorkOrderReviews.vue'
import AdminPurchases from '../views/admin/Purchases.vue'
import AdminAccounting from '../views/admin/Accounting.vue'
import AdminAdmins from '../views/admin/Admins.vue'
import AdminNewVehicles from '../views/admin/NewVehicles.vue'
import { useAuthStore } from '../store/auth'

const AdminInventory = () => import('../views/admin/Inventory.vue')

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/admin-login',
    name: 'AdminLogin',
    component: AdminLogin,
    meta: { adminEntry: true }
  },
  {
    path: '/admin-reset-password',
    name: 'AdminResetPassword',
    component: AdminResetPassword
  },
  {
    path: '/profile/complete',
    name: 'ProfileComplete',
    component: ProfileComplete,
    meta: { requiresAuth: true }
  },
  {
    path: '/profile',
    name: 'MemberCenter',
    component: MemberCenter,
    meta: { requiresAuth: true }
  },
  {
    path: '/booking',
    name: 'Booking',
    component: Booking,
    meta: { requiresAuth: true }
  },
  {
    path: '/cart',
    name: 'Cart',
    component: Cart
  },
  {
    path: '/checkout',
    name: 'Checkout',
    component: Checkout,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: AdminDashboard,
    meta: { requiresAdmin: true },
    children: [
      {
        path: 'promotions',
        redirect: { name: 'AdminPromotionSettings' }
      },
      {
        path: 'promotions/settings',
        name: 'AdminPromotionSettings',
        component: () => import('../views/admin/Promotions.vue'),
        meta: { title: '優惠活動 / 活動設定' }
      },
      {
        path: 'promotions/history',
        name: 'AdminPromotionHistory',
        component: () => import('../views/admin/Promotions.vue'),
        meta: { title: '優惠活動 / 過往活動', promotionHistory: true }
      },
      {
        path: 'bookings',
        name: 'AdminBookings',
        component: AdminBookings
      },
      {
        path: 'work-orders',
        name: 'AdminWorkOrders',
        component: AdminWorkOrders
      },
      {
        path: 'work-orders/reviews',
        name: 'AdminWorkOrderReviews',
        component: AdminWorkOrderReviews,
        meta: { requiresWorkOrderReview: true, title: '待復核工單' }
      },
      {
        path: 'work-orders/accident-estimates',
        name: 'AdminAccidentEstimates',
        component: () => import('../views/admin/AccidentEstimates.vue'),
        meta: { title: '車禍估價單' }
      },
      {
        path: 'approvals',
        name: 'AdminApprovals',
        redirect: { name: 'AdminWorkOrderReviews' },
        meta: { requiresWorkOrderReview: true }
      },
      {
        path: 'members',
        name: 'AdminMembers',
        component: AdminMembers,
        meta: { title: '客戶 / 會員管理' }
      },
      {
        path: 'vehicle-models',
        name: 'AdminVehicleModels',
        component: () => import('../views/admin/VehicleModels.vue'),
        meta: { title: '車種管理' }
      },
      {
        path: 'new-vehicles',
        name: 'AdminNewVehicles',
        component: AdminNewVehicles,
        meta: { title: '新車專區' }
      },
      {
        path: 'announcements',
        name: 'AdminAnnouncements',
        component: AdminAnnouncements
      },
      {
        path: 'portfolio',
        name: 'AdminPortfolio',
        component: AdminPortfolio
      },
      {
        path: 'products',
        name: 'AdminProducts',
        component: AdminProducts,
        meta: { title: '商城管理' }
      },
      {
        path: 'inventory',
        name: 'AdminInventory',
        redirect: { name: 'AdminInventoryProducts' }
      },
      {
        path: 'inventory/products',
        name: 'AdminInventoryProducts',
        component: AdminInventory,
        meta: { title: '庫存管理 / 商品列表', inventorySection: 'products' }
      },
      {
        path: 'inventory/parts',
        name: 'AdminInventoryParts',
        component: AdminInventory,
        meta: { title: '庫存管理 / 零件列表', inventorySection: 'parts' }
      },
      {
        path: 'inventory/labor',
        name: 'AdminInventoryLabor',
        component: AdminInventory,
        meta: { title: '庫存管理 / 工資/服務費列表', inventorySection: 'labor' }
      },
      {
        path: 'inventory/major-maintenance',
        name: 'AdminInventoryMajorMaintenance',
        component: AdminInventory,
        meta: { title: '庫存管理 / 大保養列表', inventorySection: 'majorMaintenance' }
      },
      {
        path: 'inventory/categories',
        name: 'AdminInventoryCategories',
        component: () => import('../views/admin/InventoryCategories.vue'),
        meta: { title: '庫存管理 / 分類列表及排序' }
      },
      {
        path: 'inventory/stocktake',
        name: 'AdminInventoryStocktake',
        component: AdminInventory,
        meta: { title: '庫存管理 / 盤點表', inventorySection: 'stocktake' }
      },
      {
        path: 'orders',
        name: 'AdminOrders',
        component: AdminOrders
      },
      {
        path: 'purchases',
        name: 'AdminPurchases',
        component: AdminPurchases
      },
      {
        path: 'accounting',
        name: 'AdminAccounting',
        component: AdminAccounting
      },
      {
        path: 'admins',
        name: 'AdminAdmins',
        component: AdminAdmins
      },
      {
        path: 'settings',
        name: 'AdminSettings',
        component: () => import('../views/admin/Settings.vue')
      }
    ]
  },
  {
    path: '/products',
    name: 'Products',
    component: Products
  },
  {
    path: '/portfolio/:category',
    name: 'PortfolioCategory',
    component: PortfolioCategory,
    props: true
  },
  {
    path: '/portfolio/project/:id',
    name: 'ProjectDetail',
    component: ProjectDetail,
    props: true
  },
  {
    path: '/privacy',
    name: 'PrivacyPolicy',
    component: PrivacyPolicy
  },
  {
    path: '/terms',
    name: 'TermsOfService',
    component: TermsOfService
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 全域導航守衛
router.beforeEach((to, from) => {
  // Let App render maintenance without mounting member pages or auth flows.
  if (isMaintenancePage(to.path)) return true;
  const authStore = useAuthStore()

  if (authStore.adminToken && authStore.isAdminSessionIdle()) {
    authStore.adminLogout()
    if (to.path.startsWith('/admin')) {
      return '/admin-login'
    }
  }
  
  if (to.meta.adminEntry && authStore.adminToken) {
    return '/admin'
  }

  if (to.meta.requiresAdmin && !authStore.adminToken) {
    return '/admin-login'
  }

  if (to.meta.requiresWorkOrderReview && authStore.adminUser?.role !== '最高級') {
    return '/admin/work-orders'
  }

  if (to.meta.requiresAuth && !authStore.user) {
    return '/login'
  }

  if (authStore.user) {
    const isProfileIncomplete = !authStore.user.phone || !authStore.user.motors || authStore.user.motors.length === 0;
    
    if (isProfileIncomplete && to.path !== '/profile/complete' && to.path !== '/login' && !to.path.startsWith('/admin')) {
      return '/profile/complete'
    }
  }
  
  return true
})

export default router
