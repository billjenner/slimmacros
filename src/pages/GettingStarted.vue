<template>
  <q-page class="q-pa-md">
    <div class="row justify-center">
      <div class="col-12 col-md-10 col-lg-8">
        <q-card flat bordered>
          <div class="q-pa-md">
            <div class="text-h5">Welcome to Slim Macros!</div>
            <p class="text-body2 q-mt-sm">
              I hope you find Slim Macros helpful, easy to use, and a valuable tool in reaching your
              health and fitness goals.
            </p>
            <p class="text-body2">
              You can reach me through our
              <a href="https://slimmacros.com/feedback">Feedback page</a>, or use the
              <strong>Give Feedback</strong> link at the bottom of the Docs page.
            </p>
            <p class="text-body2">Thanks for giving Slim Macros a try!</p>

            <div class="text-h5">Getting Started</div>
            <div class="text-body2 text-grey-7 q-mt-sm">
              Follow these steps to get started with Slim Macros.
            </div>
          </div>

          <q-banner
            v-if="!loading && !currentUserId"
            class="bg-info text-white q-mx-md q-mb-md"
            rounded
          >
            Sign in to save your progress and see which steps are complete.
            <template #action>
              <q-btn
                flat
                color="white"
                label="Sign in"
                :to="{ path: '/login', query: { redirect: '/getting-started' } }"
              />
            </template>
          </q-banner>

          <q-banner v-if="progressError" class="bg-negative text-white q-mx-md q-mb-md" rounded>
            We couldn't load all of your setup progress. {{ progressError }}
            <template #action>
              <q-btn flat color="white" label="Retry" :loading="loading" @click="loadProgress" />
            </template>
          </q-banner>

          <q-banner v-if="completionError" class="bg-negative text-white q-mx-md q-mb-md" rounded>
            {{ completionError }}
          </q-banner>

          <q-banner v-if="disclaimerError" class="bg-negative text-white q-mx-md q-mb-md" rounded>
            {{ disclaimerError }}
          </q-banner>

          <q-list separator aria-label="Getting started steps">
            <q-item>
              <q-item-section avatar>
                <q-spinner v-if="loading" color="primary" size="24px" />
                <q-icon
                  v-else
                  :name="statusIcon(disclaimer_acknowledged)"
                  :color="statusColor(disclaimer_acknowledged)"
                  size="sm"
                />
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-weight-medium">1. Disclaimer</q-item-label>
                <q-item-label caption>
                  Always follow the guidance and recommendations of your healthcare providers
                  regarding your health, fitness, nutrition, and overall well-being. Slim Macros is
                  a tracking tool intended for informational purposes only and assumes no
                  responsibility or liability for decisions or actions taken based on the
                  information recorded or provided through this application.
                </q-item-label>
                <q-btn
                  v-if="!disclaimer_acknowledged"
                  class="self-start q-mt-sm"
                  color="primary"
                  label="I acknowledge"
                  :loading="savingDisclaimer"
                  :disable="!currentUserId || loading || savingDisclaimer"
                  @click="acknowledgeDisclaimer"
                />
              </q-item-section>
            </q-item>

            <q-item clickable v-ripple to="/items?tab=profile">
              <q-item-section avatar>
                <q-spinner v-if="loading" color="primary" size="24px" />
                <q-icon
                  v-else
                  :name="statusIcon(profileComplete)"
                  :color="statusColor(profileComplete)"
                  size="sm"
                />
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-weight-medium">2. Create a profile</q-item-label>
                <q-item-label caption>
                  Items &gt; Profile &gt; Enter user details &gt; Select a Diet Type &gt; load
                  template &gt; Save Profile
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon name="chevron_right" color="grey-6" />
              </q-item-section>
            </q-item>

            <q-item clickable v-ripple to="/items?tab=food">
              <q-item-section avatar>
                <q-spinner v-if="loading" color="primary" size="24px" />
                <q-icon
                  v-else
                  :name="statusIcon(foodComplete)"
                  :color="statusColor(foodComplete)"
                  size="sm"
                />
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-weight-medium">3. Add a food item</q-item-label>
                <q-item-label caption>
                  Items &gt; Food &gt; Add Food &gt; Enter Details &gt; Save Food
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon name="chevron_right" color="grey-6" />
              </q-item-section>
            </q-item>

            <q-item clickable v-ripple to="/log?tab=food">
              <q-item-section avatar>
                <q-spinner v-if="loading" color="primary" size="24px" />
                <q-icon
                  v-else
                  :name="statusIcon(foodLogComplete)"
                  :color="statusColor(foodLogComplete)"
                  size="sm"
                />
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-weight-medium">4. Log food consumption</q-item-label>
                <q-item-label caption>
                  Log &gt; Food &gt; Select a Food Item &gt; enter number of servings &gt; Add to
                  Log
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon name="chevron_right" color="grey-6" />
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-spinner v-if="loading" color="primary" size="24px" />
                <q-icon
                  v-else
                  :name="statusIcon(finalStepComplete)"
                  :color="statusColor(finalStepComplete)"
                  size="sm"
                />
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-weight-medium">5. Explore more</q-item-label>
                <q-item-label caption>
                  <template v-if="basicStepsComplete">
                    You've completed the basic steps to log and track food.
                  </template>
                  <template v-else>
                    Complete the profile, food, and food-log steps to get started logging and
                    tracking food.
                  </template>
                  You can similarly track workouts and exercises, supplements, and weight. Review
                  feedback and progress on the Dashboard.
                </q-item-label>
                <q-item-label v-if="finalStepComplete" caption class="text-positive">
                  Completed
                </q-item-label>
                <div class="row q-gutter-sm q-mt-sm">
                  <q-btn
                    label="Done"
                    color="primary"
                    :loading="savingCompletion"
                    :disable="!basicStepsComplete || finalStepComplete !== false || loading"
                    @click="completeFinalStep"
                  />
                </div>
              </q-item-section>
            </q-item>
          </q-list>

          <div class="q-pa-md">
            <q-banner
              v-if="foodLogComplete && workoutLogComplete === false"
              rounded
              class="bg-grey-2 q-mb-sm"
            >
              <template #avatar>
                <q-icon name="fitness_center" color="primary" />
              </template>
              You haven't logged a workout yet. You can log workouts in a similar way to food.
              <template #action>
                <q-btn flat color="primary" label="Log a workout" to="/log?tab=workouts" />
              </template>
            </q-banner>

            <q-banner
              v-if="foodLogComplete && supplementLogComplete === false"
              rounded
              class="bg-grey-2 q-mb-sm"
            >
              <template #avatar>
                <q-icon name="medication" color="primary" />
              </template>
              You haven't logged a supplement yet. You can log supplements in a similar way to food
              consumption.
              <template #action>
                <q-btn flat color="primary" label="Log a supplement" to="/log?tab=supplements" />
              </template>
            </q-banner>

            <q-banner rounded class="bg-grey-2">
              <template #avatar>
                <q-icon name="view_kanban" color="primary" />
              </template>
              Review your feedback and progress on the Dashboard.
              <template #action>
                <q-btn flat color="primary" label="View dashboard" to="/dashboard" />
              </template>
            </q-banner>
          </div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useUsersStore } from 'stores/users'
import { useProfileStore } from 'stores/profile'
import { useFoodStore } from 'stores/food'
import { useFoodLogsStore } from 'stores/food-logs'
import { useWorkoutLogsStore } from 'stores/workout-logs'
import { usesupplementsLogStore } from 'stores/supplements_log'
import { supabase } from 'src/lib/supabase'
import {
  hasCompletedFoodSetup,
  saveDisclaimerAcknowledgement,
  saveGettingStartedCompletion,
} from '../utils/getting-started'

const usersStore = useUsersStore()
const profileStore = useProfileStore()
const foodStore = useFoodStore()
const foodLogsStore = useFoodLogsStore()
const workoutLogsStore = useWorkoutLogsStore()
const supplementLogsStore = usesupplementsLogStore()

const currentUserId = ref(null)
const loading = ref(true)
const progressError = ref('')
const profileComplete = ref(null)
const foodComplete = ref(null)
const foodLogComplete = ref(null)
const workoutLogComplete = ref(null)
const supplementLogComplete = ref(null)
const finalStepComplete = ref(null)
const disclaimer_acknowledged = ref(false)
const savingDisclaimer = ref(false)
const disclaimerError = ref('')
const savingCompletion = ref(false)
const completionError = ref('')
const basicStepsComplete = computed(() =>
  hasCompletedFoodSetup(profileComplete.value, foodComplete.value, foodLogComplete.value),
)

function statusIcon(isComplete) {
  if (isComplete === null) {
    return 'help_outline'
  }

  return isComplete ? 'check_circle' : 'radio_button_unchecked'
}

function statusColor(isComplete) {
  if (isComplete === null) {
    return 'grey-6'
  }

  return isComplete ? 'positive' : 'secondary'
}

async function loadProgress() {
  loading.value = true
  progressError.value = ''
  completionError.value = ''
  profileComplete.value = null
  foodComplete.value = null
  foodLogComplete.value = null
  workoutLogComplete.value = null
  supplementLogComplete.value = null
  finalStepComplete.value = null
  disclaimerError.value = ''

  try {
    const user = await usersStore.restoreSessionFromAuth()
    currentUserId.value = user?.user_id || null

    if (!currentUserId.value) {
      return
    }

    const userId = currentUserId.value
    const [profile, foods, foodLogs, workoutLogs, supplementLogs] = await Promise.all([
      profileStore.loadCurrentProfile(userId),
      foodStore.loadFood(userId),
      foodLogsStore.loadFoodLogs(userId),
      workoutLogsStore.loadWorkoutLogs(userId),
      supplementLogsStore.loadSupplementLogs(userId),
    ])

    if (!profileStore.error) {
      profileComplete.value = Boolean(profile?.diet_type)
      if (profile && !Object.hasOwn(profile, 'disclaimer_acknowledged')) {
        disclaimerError.value =
          'Disclaimer acknowledgement is not configured. Apply the profile schema update and retry.'
      } else {
        disclaimer_acknowledged.value = profile?.disclaimer_acknowledged === true
      }

      if (profile && !Object.hasOwn(profile, 'getting_started_completed')) {
        completionError.value =
          'Getting Started completion is not configured. Apply the profile schema update and retry.'
      } else {
        finalStepComplete.value = Boolean(profile?.getting_started_completed)
      }
    }

    if (!foodStore.error) {
      foodComplete.value = foods.some((food) => String(food?.user_id) === String(userId))
    }

    if (!foodLogsStore.error) {
      foodLogComplete.value = foodLogs.length > 0
    }

    if (!workoutLogsStore.error) {
      workoutLogComplete.value = workoutLogs.length > 0
    }

    if (!supplementLogsStore.error) {
      supplementLogComplete.value = supplementLogs.length > 0
    }

    progressError.value = [
      profileStore.error,
      foodStore.error,
      foodLogsStore.error,
      workoutLogsStore.error,
      supplementLogsStore.error,
    ]
      .filter(Boolean)
      .join(' ')
  } catch (error) {
    progressError.value = error?.message || 'Unable to load setup progress.'
  } finally {
    loading.value = false
  }
}

async function acknowledgeDisclaimer() {
  if (!currentUserId.value || disclaimer_acknowledged.value || savingDisclaimer.value) {
    return
  }
  if (usersStore.currentUser?.user_id !== currentUserId.value) {
    disclaimerError.value = 'Your session changed. Reload your progress before acknowledging.'
    return
  }
  if (!supabase) {
    disclaimerError.value = 'Supabase client is not configured.'
    return
  }

  const userId = currentUserId.value
  disclaimerError.value = ''
  savingDisclaimer.value = true
  try {
    await saveDisclaimerAcknowledgement(supabase, userId)
    if (currentUserId.value === userId && usersStore.currentUser?.user_id === userId) {
      disclaimer_acknowledged.value = true
      if (profileStore.currentProfile?.user_id === userId) {
        profileStore.currentProfile.disclaimer_acknowledged = true
      }
    }
  } catch (error) {
    disclaimerError.value = error?.message || 'Unable to save disclaimer acknowledgement.'
  } finally {
    savingDisclaimer.value = false
  }
}

async function completeFinalStep() {
  if (
    !currentUserId.value ||
    !basicStepsComplete.value ||
    finalStepComplete.value !== false ||
    savingCompletion.value
  ) {
    return
  }
  if (usersStore.currentUser?.user_id !== currentUserId.value) {
    completionError.value =
      'Your session changed. Reload your progress before completing this step.'
    return
  }
  if (!supabase) {
    completionError.value = 'Supabase client is not configured.'
    return
  }

  const userId = currentUserId.value
  completionError.value = ''
  savingCompletion.value = true
  try {
    await saveGettingStartedCompletion(supabase, userId)
    if (currentUserId.value === userId && usersStore.currentUser?.user_id === userId) {
      finalStepComplete.value = true
      if (profileStore.currentProfile?.user_id === userId) {
        profileStore.currentProfile.getting_started_completed = true
      }
    }
  } catch (error) {
    completionError.value = error?.message || 'Unable to save getting started completion.'
  } finally {
    savingCompletion.value = false
  }
}

onMounted(loadProgress)
</script>
