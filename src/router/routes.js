const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        component: () => import('pages/Intro.vue'),
        meta: {
          seo: {
            title: 'Home',
            description: 'Learn about Slim Macros and begin your personality journey.',
            canonicalPath: '/',
          },
        },
      },
      {
        path: 'getting-started',
        component: () => import('pages/GettingStarted.vue'),
        meta: {
          seo: {
            title: 'Getting Started',
            description: 'Set up your profile, add food, and log your first meal in Slim Macros.',
            canonicalPath: '/getting-started',
          },
        },
      },
      {
        path: 'dashboard',
        component: () => import('pages/Dashboard.vue'),
        meta: {
          requiresAuth: true,
          seo: {
            title: 'Dashboard',
            description: 'Overview of your Slim Macros activities.',
            canonicalPath: '/dashboard',
          },
        },
      },
      {
        path: 'docs',
        component: () => import('pages/Docs.vue'),
        meta: {
          seo: {
            title: 'Docs',
            description: 'Discover the story and idea behind Slim Macros.',
            canonicalPath: '/docs',
          },
        },
      },
      {
        path: 'login',
        component: () => import('pages/Login.vue'),
        meta: {
          seo: {
            title: 'Login',
            description: 'Sign in to continue your Slim Macros experience.',
            canonicalPath: '/login',
          },
        },
      },
      {
        path: 'barcode-scanner',
        component: () => import('pages/BarcodeScanner.vue'),
        meta: {
          requiresAuth: true,
          seo: {
            title: 'Barcode Scanner',
            description: 'Scan barcodes using your device camera.',
            canonicalPath: '/barcode-scanner',
          },
        },
      },
      {
        path: 'tst-food-facts',
        component: () => import('pages/tstFoodFacts.vue'),
        meta: {
          requiresAuth: true,
          seo: {
            title: 'Tst Food Facts',
            description: 'Look up a barcode on Open Food Facts.',
            canonicalPath: '/tst-food-facts',
          },
        },
      },
      {
        path: 'exercise',
        component: () => import('pages/Exercise.vue'),
        meta: {
          requiresAuth: true,
          requiresAdmin: true,
          seo: {
            title: 'Exercise',
            description: 'Maintain the exercise list and videos.',
            canonicalPath: '/exercise',
          },
        },
      },
      {
        path: 'create-login',
        component: () => import('pages/CreateLogin.vue'),
        meta: {
          seo: {
            title: 'Create account',
            description: 'Create an account to save your personality results.',
            canonicalPath: '/create-login',
          },
        },
      },
      {
        path: 'forgot-password',
        component: () => import('pages/ForgotPassword.vue'),
        meta: {
          seo: {
            title: 'Forgot password',
            description: 'Reset your password to access your Slim Macros account.',
            canonicalPath: '/forgot-password',
          },
        },
      },
      {
        path: 'reset-password',
        component: () => import('pages/ResetPassword.vue'),
        meta: {
          seo: {
            title: 'Reset password',
            description: 'Choose a new password for your Slim Macros account.',
            canonicalPath: '/reset-password',
          },
        },
      },
      {
        path: 'change-password',
        component: () => import('pages/ChangePassword.vue'),
        meta: {
          requiresAuth: true,
          seo: {
            title: 'Change password',
            description: 'Change the password for your Slim Macros account.',
            canonicalPath: '/change-password',
          },
        },
      },
      {
        path: 'profile',
        component: () => import('components/Items/Profile.vue'),
        meta: {
          requiresAuth: true,
          seo: {
            title: 'Profile',
            description: 'Create and manage your Slim Macros profile.',
            canonicalPath: '/profile',
          },
        },
      },
      {
        path: 'items',
        component: () => import('pages/Items.vue'),
        meta: {
          requiresAuth: true,
          seo: {
            title: 'Items',
            description: 'Manage food, workouts, supplements, and your profile.',
            canonicalPath: '/items',
          },
        },
      },
      {
        path: 'users',
        component: () => import('pages/Users.vue'),
        meta: {
          requiresAuth: true,
          requiresAdmin: true,
          seo: {
            title: 'Users',
            description: 'View the users and community members in Slim Macros.',
            canonicalPath: '/users',
          },
        },
      },
      {
        path: 'feedback',
        component: () => import('src/pages/Feedback.vue'),
        meta: {
          requiresAuth: true,
          seo: {
            title: 'Feedback',
            description: 'User can submit feedback and suggestions for Slim Macros.',
            canonicalPath: '/feedback',
          },
        },
      },
      {
        path: 'feedback-list',
        component: () => import('src/pages/FeedbackList.vue'),
        meta: {
          requiresAuth: true,
          requiresAdmin: true,
          seo: {
            title: 'Feedback List',
            description: 'View feedback submitted by Slim Macros users.',
            canonicalPath: '/feedback-list',
          },
        },
      },
      {
        path: 'food',
        component: () => import('components/Items/Food.vue'),
        meta: {
          requiresAuth: true,
          seo: {
            title: 'Food',
            description: 'Create and manage your Slim Macros food entries.',
            canonicalPath: '/food',
          },
        },
      },
      {
        path: 'workouts',
        component: () => import('components/Items/Workouts.vue'),
        meta: {
          requiresAuth: true,
          seo: {
            title: 'Workouts',
            description: 'Create and manage your Slim Macros workout entries.',
            canonicalPath: '/workouts',
          },
        },
      },
      {
        path: 'supplements',
        component: () => import('components/Items/Supplements.vue'),
        meta: {
          requiresAuth: true,
          seo: {
            title: 'supplements',
            description: 'Create and manage your Slim Macros supplement log entries.',
            canonicalPath: '/supplements',
          },
        },
      },
      {
        path: 'log',
        component: () => import('pages/Log.vue'),
        meta: {
          requiresAuth: true,
          seo: {
            title: 'Log',
            description: 'Track food consumption and servings throughout the day.',
            canonicalPath: '/log',
          },
        },
      },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
    meta: {
      seo: {
        title: 'Page not found',
        description: 'The page you requested could not be found.',
        canonicalPath: '/404',
        robots: 'noindex,follow',
      },
    },
  },
]

export default routes
