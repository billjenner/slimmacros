<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated color="primary">
      <q-toolbar>
        <q-btn
          v-if="$q.screen.lt.md"
          flat
          dense
          round
          icon="menu"
          @click="leftDrawerOpen = !leftDrawerOpen"
        />
        <q-toolbar-title>
          <router-link to="/" class="brand-link row items-center no-wrap">
            <q-img
              src="/icons/favicon-48x48.png"
              alt="Slim Macros"
              class="q-mr-sm"
              style="width: 21px; height: 32px; border-radius: 4px"
            />
            <span>Slim Macros</span>
          </router-link>
        </q-toolbar-title>

        <template v-if="!$q.screen.lt.md">
          <q-btn
            v-if="showGettingStarted"
            flat
            icon="checklist"
            label="Getting Started"
            to="/getting-started"
            class="q-mx-sm toolbar-nav-button"
            :style="buttonStyle('/getting-started')"
            @mouseover="hoveredPath = '/getting-started'"
            @mouseleave="hoveredPath = null"
          />
          <template v-if="isSignedIn">
            <q-btn
              flat
              icon="library_add"
              label="Log"
              to="/log"
              class="q-mx-sm toolbar-nav-button"
              style="min-width: 126px"
              :style="buttonStyle('/log')"
              @mouseover="hoveredPath = '/log'"
              @mouseleave="hoveredPath = null"
            />
            <q-btn
              flat
              icon="inventory_2"
              label="Items"
              to="/items"
              class="q-mx-sm toolbar-nav-button"
              style="min-width: 126px"
              :style="buttonStyle('/items')"
              @mouseover="hoveredPath = '/items'"
              @mouseleave="hoveredPath = null"
            />
            <q-btn
              flat
              icon="view_kanban"
              label="Dashboard"
              to="/dashboard"
              class="q-mx-sm toolbar-nav-button"
              style="min-width: 126px"
              :style="buttonStyle('/dashboard')"
              @mouseover="hoveredPath = '/dashboard'"
              @mouseleave="hoveredPath = null"
            />
            <q-btn
              flat
              icon="menu_book"
              label="Docs"
              to="/docs"
              class="q-mx-sm toolbar-nav-button"
              style="min-width: 126px"
              :style="buttonStyle('/docs')"
              @mouseover="hoveredPath = '/docs'"
              @mouseleave="hoveredPath = null"
            />
          </template>
          <q-btn
            v-if="showLogin"
            flat
            icon="login"
            label="LOGIN"
            to="/login"
            class="q-mx-sm toolbar-nav-button"
            style="min-width: 126px"
            :style="buttonStyle('/login')"
            @mouseover="hoveredPath = '/login'"
            @mouseleave="hoveredPath = null"
          />
          <q-btn
            v-else-if="isSignedIn"
            flat
            round
            :label="userInitials"
            aria-label="Sign out"
            class="q-mx-sm user-initials-button"
            @click="signOut()"
          >
            <q-tooltip>Sign out</q-tooltip>
          </q-btn>
        </template>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" side="left" bordered overlay :width="172">
      <q-list padding class="drawer-navigation">
        <q-item :active="route.path === '/'" clickable v-ripple @click="navigateAndClose('/')">
          <q-item-section avatar>
            <q-icon name="home" />
          </q-item-section>
          <q-item-section>Intro</q-item-section>
        </q-item>
        <q-item
          v-if="showGettingStarted"
          :active="route.path === '/getting-started'"
          clickable
          v-ripple
          @click="navigateAndClose('/getting-started')"
        >
          <q-item-section avatar>
            <q-icon name="checklist" />
          </q-item-section>
          <q-item-section>Getting Started</q-item-section>
        </q-item>
        <q-item
          v-if="isSignedIn"
          :active="route.path === '/log'"
          clickable
          v-ripple
          @click="navigateAndClose('/log')"
        >
          <q-item-section avatar>
            <q-icon name="library_add" />
          </q-item-section>
          <q-item-section>Log</q-item-section>
        </q-item>
        <q-item
          v-if="isSignedIn"
          :active="route.path === '/items'"
          clickable
          v-ripple
          @click="navigateAndClose('/items')"
        >
          <q-item-section avatar>
            <q-icon name="inventory_2" />
          </q-item-section>
          <q-item-section>Items</q-item-section>
        </q-item>
        <q-item
          v-if="isSignedIn"
          :active="route.path === '/dashboard'"
          clickable
          v-ripple
          @click="navigateAndClose('/dashboard')"
        >
          <q-item-section avatar>
            <q-icon name="view_kanban" />
          </q-item-section>
          <q-item-section>Dashboard</q-item-section>
        </q-item>
        <q-item
          v-if="isSignedIn"
          :active="route.path === '/docs'"
          clickable
          v-ripple
          @click="navigateAndClose('/docs')"
        >
          <q-item-section avatar>
            <q-icon name="menu_book" />
          </q-item-section>
          <q-item-section>Docs</q-item-section>
        </q-item>
        <q-item
          v-if="isAdmin"
          :active="route.path === '/users'"
          clickable
          v-ripple
          @click="navigateAndClose('/users')"
        >
          <q-item-section avatar>
            <q-icon name="group" />
          </q-item-section>
          <q-item-section>Users</q-item-section>
        </q-item>
        <q-item
          v-if="isAdmin"
          :active="route.path === '/feedback'"
          clickable
          v-ripple
          @click="navigateAndClose('/feedback')"
        >
          <q-item-section avatar>
            <q-icon name="rate_review" />
          </q-item-section>
          <q-item-section>Submit Feedback</q-item-section>
        </q-item>
        <q-item
          v-if="isAdmin"
          :active="route.path === '/feedback-list'"
          clickable
          v-ripple
          @click="navigateAndClose('/feedback-list')"
        >
          <q-item-section avatar>
            <q-icon name="list_alt" />
          </q-item-section>
          <q-item-section>Feedback List</q-item-section>
        </q-item>
        <q-item
          v-if="isAdmin"
          :active="route.path === '/barcode-scanner'"
          clickable
          v-ripple
          @click="navigateAndClose('/barcode-scanner')"
        >
          <q-item-section avatar>
            <q-icon name="qr_code_scanner" />
          </q-item-section>
          <q-item-section>Barcode Scanner</q-item-section>
        </q-item>
        <q-item
          v-if="isAdmin"
          :active="route.path === '/tst-food-facts'"
          clickable
          v-ripple
          @click="navigateAndClose('/tst-food-facts')"
        >
          <q-item-section avatar>
            <q-icon name="science" />
          </q-item-section>
          <q-item-section>Tst Food Facts</q-item-section>
        </q-item>
        <q-item
          v-if="isAdmin"
          :active="route.path === '/exercise'"
          clickable
          v-ripple
          @click="navigateAndClose('/exercise')"
        >
          <q-item-section avatar>
            <q-icon name="fitness_center" />
          </q-item-section>
          <q-item-section>Exercise</q-item-section>
        </q-item>
        <q-item
          v-if="showLogin"
          :active="route.path === '/login'"
          clickable
          v-ripple
          @click="navigateAndClose('/login')"
        >
          <q-item-section avatar>
            <q-icon name="login" />
          </q-item-section>
          <q-item-section>Login</q-item-section>
        </q-item>
        <q-item v-else-if="isSignedIn" clickable v-ripple @click="signOut()">
          <q-item-section avatar>
            <q-icon name="logout" />
          </q-item-section>
          <q-item-section>Sign out</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view v-slot="{ Component, route: currentRoute }">
        <transition name="screen-fade" mode="out-in">
          <component :is="Component" :key="currentRoute.path" />
        </transition>
      </router-view>
    </q-page-container>
    <q-footer class="bg-primary text-white q-pa-sm">
      <div class="row items-center justify-between">
        <div class="text-caption">V: {{ appVersion }}-{{ appCommit }}</div>
        <div v-if="usersStore.currentUser && usersStore.currentUser.email">
          {{ profileStore.currentProfile?.fname }}
          {{ profileStore.currentProfile?.lname }}
        </div>
        <div v-else class="text-caption">Not logged in</div>
      </div>
    </q-footer>

    <q-dialog v-model="showInstallDialog" persistent>
      <q-card style="min-width: 320px; max-width: 420px">
        <q-card-section>
          <div class="text-h6">Install Slim Macros App?</div>
        </q-card-section>

        <q-card-section>
          Install this app on your device for a faster, full-screen experience.
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat color="negative" label="Not now" @click="dismissInstallDialog" />
          <q-btn color="secondary" label="Install" @click="promptInstall" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="showSignOutDialog">
      <q-card style="min-width: 320px; max-width: 420px">
        <q-card-section>
          <div class="text-h6">Sign out?</div>
        </q-card-section>

        <q-card-section>Are you sure you want to sign out?</q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" @click="showSignOutDialog = false" />
          <q-btn color="negative" label="Sign out" @click="confirmSignOut" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <OfflineConnectionCard v-model="showOfflineDialog" />
  </q-layout>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'
import { useUsersStore } from 'stores/users'
import { useProfileStore } from 'stores/profile'
import OfflineConnectionCard from 'components/OfflineConnectionCard.vue'
import { hasCompletedGettingStarted } from '../utils/getting-started'

const $q = useQuasar()
const route = useRoute()
const hoveredPath = ref(null)
const usersStore = useUsersStore()
const profileStore = useProfileStore()
const router = useRouter()
const leftDrawerOpen = ref(false)
const deferredInstallPrompt = ref(null)
const showInstallDialog = ref(false)
const showSignOutDialog = ref(false)
const showOfflineDialog = ref(false)
const loadedProfileUserId = ref(null)

const appVersion = process.env.APP_VERSION
const appCommit = process.env.APP_COMMIT

const userInitials = computed(() => {
  const firstInitial = String(profileStore.currentProfile?.fname || '')
    .trim()
    .charAt(0)
  const lastInitial = String(profileStore.currentProfile?.lname || '')
    .trim()
    .charAt(0)

  return `${firstInitial}${lastInitial}`.toUpperCase() || 'U'
})

const isSignedIn = computed(() => Boolean(usersStore.currentUser && usersStore.currentUser.email))
const showLogin = computed(
  () => !isSignedIn.value && !route.matched.some((record) => record.path === '/login'),
)
const showGettingStarted = computed(
  () =>
    isSignedIn.value &&
    loadedProfileUserId.value === usersStore.currentUser?.user_id &&
    (!profileStore.currentProfile ||
      profileStore.currentProfile.user_id === usersStore.currentUser?.user_id) &&
    !hasCompletedGettingStarted(usersStore.currentUser?.user_id, profileStore.currentProfile),
)

const isAdmin = computed(() => {
  const adminEmail = String(import.meta.env.VITE_FORMSUBMIT_RECIPIENT || '')
    .trim()
    .toLowerCase()
  const currentEmail = String(usersStore.currentUser?.email || '')
    .trim()
    .toLowerCase()

  return Boolean(adminEmail) && currentEmail === adminEmail
})

async function navigate(path) {
  router.push(path)
}

async function signOut() {
  showSignOutDialog.value = true
}

async function confirmSignOut() {
  showSignOutDialog.value = false
  await usersStore.logoutUser()
  router.push('/login')
}

async function navigateAndClose(path) {
  leftDrawerOpen.value = false
  if (path === '/login') {
    router.push(path)
    return
  }

  await navigate(path)
}

// TODO: Use with capacitor
// async function exitApp() {
//   await App.exitApp()
// }

function buttonStyle(path) {
  if (route.path === path) {
    return { backgroundColor: 'var(--q-secondary)' }
  }

  if (hoveredPath.value === path) {
    return { backgroundColor: 'var(--q-warning)' }
  }

  return { backgroundColor: 'var(--q-negative)' }
}

function dismissInstallDialog() {
  showInstallDialog.value = false
}

async function promptInstall() {
  if (!deferredInstallPrompt.value) {
    showInstallDialog.value = false
    return
  }

  deferredInstallPrompt.value.prompt()
  await deferredInstallPrompt.value.userChoice
  deferredInstallPrompt.value = null
  showInstallDialog.value = false
}

function handleBeforeInstallPrompt(event) {
  event.preventDefault()
  deferredInstallPrompt.value = event
  showInstallDialog.value = true
}

function handleAppInstalled() {
  deferredInstallPrompt.value = null
  showInstallDialog.value = false
}

onMounted(() => {
  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
  window.addEventListener('appinstalled', handleAppInstalled)
})

watch(
  () => usersStore.currentUser?.user_id,
  async (userId, previousUserId, onCleanup) => {
    let active = true
    onCleanup(() => {
      active = false
    })
    loadedProfileUserId.value = null
    if (userId) {
      await profileStore.loadCurrentProfile(userId)
      if (active && !profileStore.error) {
        loadedProfileUserId.value = userId
      }
    } else {
      profileStore.currentProfile = null
    }
  },
  { immediate: true },
)

watch(
  () => usersStore.offlineAttempts,
  (attempts, previous) => {
    if (attempts > previous) {
      showOfflineDialog.value = true
    }
  },
)

watch(
  () => usersStore.isOffline || profileStore.isOffline,
  (isOffline) => {
    if (isOffline) {
      showOfflineDialog.value = true
    }
  },
)

onBeforeUnmount(() => {
  window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
  window.removeEventListener('appinstalled', handleAppInstalled)
})
</script>

<style scoped>
.screen-fade-enter-active,
.screen-fade-leave-active {
  transition:
    opacity 200ms ease,
    transform 200ms ease,
    filter 200ms ease;
}

.screen-fade-enter-from,
.screen-fade-leave-to {
  opacity: 0;
  transform: translateY(18px);
  filter: blur(4px);
}

.screen-fade-enter-to,
.screen-fade-leave-from {
  opacity: 1;
  transform: translateY(0);
  filter: blur(0);
}

.brand-link {
  color: inherit;
  text-decoration: none;
}

.user-initials-button {
  background-color: var(--q-secondary);
  min-width: 40px;
  min-height: 40px;
}

.toolbar-nav-button:hover :deep(.q-icon) {
  color: var(--q-primary);
}

.drawer-navigation :deep(.q-item--clickable:hover) {
  background-color: var(--q-warning);
  color: white;
}

.drawer-navigation :deep(.q-icon) {
  color: var(--q-secondary);
}

.drawer-navigation :deep(.q-item--clickable:hover .q-icon) {
  color: var(--q-primary);
}

.drawer-navigation :deep(.q-item--active .q-icon),
.drawer-navigation :deep(.q-item--active:hover .q-icon) {
  color: white;
}

.drawer-navigation :deep(.q-item--active) {
  background-color: var(--q-secondary);
  color: white;
}

.drawer-navigation :deep(.q-item--active:hover) {
  background-color: var(--q-secondary);
}
</style>
