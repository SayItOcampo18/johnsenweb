<template>
  <div class="sleep-page">
    <header class="sleep-header">
      <h1>Sleep & Recovery</h1>
      <p>Your body recovers best during deep sleep cycles.</p>
    </header>

    <div class="sleep-grid">
      <div class="card score-card">
        <h3>Recovery Score</h3>
        <div class="svg-container">
          <svg viewBox="0 0 100 100">
            <circle class="bg" cx="50" cy="50" r="45" />
            <circle 
              class="progress" 
              cx="50" cy="50" r="45" 
              :style="{ strokeDashoffset: 283 - (283 * recoveryScore) / 100 }"
            />
          </svg>
          <div class="score-text">
            <span class="number">{{ recoveryScore }}</span>
            <span class="label">Optimal</span>
          </div>
        </div>
      </div>

      <div class="card log-card">
        <h3>Last Night's Rest</h3>
        <div class="input-group">
          <label>Hours Slept</label>
          <input type="number" v-model="hoursSlept" step="0.5" min="0" max="24">
        </div>
        <div class="stats-summary">
          <p v-if="hoursSlept < 7" class="warning">⚠️ Below target (7-9h)</p>
          <p v-else class="success">✅ Great recovery window</p>
        </div>
      </div>

      <div class="card routine-card">
        <h3>Wind-down Routine</h3>
        <div v-for="habit in habits" :key="habit.id" class="habit-row">
          <input type="checkbox" v-model="habit.done" :id="'habit-' + habit.id">
          <label :for="'habit-' + habit.id" :class="{ completed: habit.done }">
            {{ habit.text }}
          </label>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const hoursSlept = ref(7.5);

const habits = ref([
  { id: 1, text: 'No screens 30m before bed', done: false },
  { id: 2, text: 'Room temperature below 20°C', done: true },
  { id: 3, text: 'Read a physical book', done: false },
  { id: 4, text: 'Daily reflection complete', done: false }
]);

// Simple logic to calculate a score based on hours and habits
const recoveryScore = computed(() => {
  const habitPoints = (habits.value.filter(h => h.done).length / habits.value.length) * 40;
  const hourPoints = Math.min((hoursSlept.value / 8) * 60, 60);
  return Math.round(habitPoints + hourPoints);
});
</script>

<style scoped>
.sleep-page { padding: 20px; max-width: 1000px; margin: 0 auto; color: #e2e8f0; }
.sleep-header { margin-bottom: 30px; }

.sleep-grid { 
  display: grid; 
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); 
  gap: 20px; 
}

.card { 
  background: #1e293b; 
  border-radius: 20px; 
  padding: 25px; 
  border: 1px solid #334155; 
}

/* SVG Progress Circle */
.svg-container { position: relative; width: 150px; height: 150px; margin: 20px auto; }
svg { transform: rotate(-90deg); }
circle { fill: none; stroke-width: 8; stroke-linecap: round; }
circle.bg { stroke: #334155; }
circle.progress { 
  stroke: #818cf8; 
  stroke-dasharray: 283; 
  transition: stroke-dashoffset 1s ease-out; 
}

.score-text { 
  position: absolute; top: 50%; left: 50%; 
  transform: translate(-50%, -50%); 
  text-align: center; 
}
.score-text .number { font-size: 2rem; font-weight: bold; display: block; }

/* Habit Checklist */
.habit-row { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.completed { text-decoration: line-through; opacity: 0.5; }

input[type="number"] {
  background: #0f172a; border: 1px solid #334155; color: white;
  padding: 8px; border-radius: 8px; width: 80px; font-size: 1.1rem;
}

.success { color: #4ade80; font-weight: bold; }
.warning { color: #fbbf24; }
</style>