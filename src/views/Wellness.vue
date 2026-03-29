<template>
  <div class="wellness-page">
    <!-- Page header -->
    <div class="page-hero">
      <div class="hero-badge">🌿 Wellness</div>
      <h1>Sleep & <span class="g-text">Recovery</span></h1>
      <p>Track your rest, build rituals, and watch your score grow.</p>
    </div>

    <div class="wellness-grid">
      <!-- Recovery Score Ring -->
      <div class="card score-card">
        <div class="card-label">Recovery Score</div>
        <div class="ring-wrap">
          <svg viewBox="0 0 120 120" class="ring-svg">
            <circle class="ring-bg" cx="60" cy="60" r="50"/>
            <circle
              class="ring-progress"
              cx="60" cy="60" r="50"
              :style="{ strokeDashoffset: 314 - (314 * recoveryScore) / 100 }"
              :stroke="scoreColor"
            />
          </svg>
          <div class="ring-center">
            <span class="ring-num">{{ recoveryScore }}</span>
            <span class="ring-label">{{ scoreLabel }}</span>
          </div>
        </div>
        <div class="score-pills">
          <div class="score-pill" v-for="item in scoreBreakdown" :key="item.label">
            <span class="pill-val" :style="{ color: item.color }">{{ item.val }}</span>
            <span>{{ item.label }}</span>
          </div>
        </div>
      </div>

      <!-- Sleep Logger -->
      <div class="card log-card">
        <div class="card-label">Last Night's Sleep</div>
        <div class="sleep-display">
          <span class="sleep-hours">{{ hoursSlept }}</span>
          <span class="sleep-unit">hrs</span>
        </div>
        <input
          type="range"
          v-model="hoursSlept"
          min="0" max="12" step="0.5"
          class="sleep-slider"
        />
        <div class="sleep-range-labels"><span>0h</span><span>6h</span><span>12h</span></div>

        <div class="sleep-status" :class="sleepClass">
          <span>{{ sleepIcon }}</span>
          {{ sleepStatusMsg }}
        </div>

        <div class="sleep-tips">
          <div v-for="tip in sleepTips" :key="tip" class="sleep-tip">
            <span class="tip-dot"></span>{{ tip }}
          </div>
        </div>
      </div>

      <!-- Habits -->
      <div class="card habits-card">
        <div class="card-label">Wind-Down Routine</div>
        <div class="habits-list">
          <div
            v-for="habit in habits"
            :key="habit.id"
            class="habit-row"
            :class="{ done: habit.done }"
            @click="habit.done = !habit.done"
          >
            <div class="habit-check" :class="{ checked: habit.done }">
              <svg v-if="habit.done" viewBox="0 0 12 12" width="12" height="12">
                <polyline points="1.5,6 4.5,9 10.5,3" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <span class="habit-icon">{{ habit.icon }}</span>
            <span class="habit-text">{{ habit.text }}</span>
          </div>
        </div>
        <div class="habits-progress">
          <div class="habits-bar-bg">
            <div class="habits-bar-fill" :style="{ width: habitPercent + '%' }"></div>
          </div>
          <span>{{ completedHabits }}/{{ habits.length }} habits</span>
        </div>
      </div>

      <!-- Weekly trend mock -->
      <div class="card trend-card">
        <div class="card-label">This Week</div>
        <div class="trend-bars">
          <div v-for="day in weekData" :key="day.d" class="trend-col">
            <div class="trend-bar-wrap">
              <div class="trend-bar" :style="{ height: day.h + '%', background: day.color }"></div>
            </div>
            <span class="trend-day">{{ day.d }}</span>
          </div>
        </div>
        <div class="trend-legend">
          <span class="legend-dot" style="background:#00e5cc"></span>Good sleep
          <span class="legend-dot ml" style="background:#818cf8"></span>Average
          <span class="legend-dot ml" style="background:#f87171"></span>Poor
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

defineOptions({ name: 'WellnessView' })

const hoursSlept = ref(7.5);

const habits = ref([
  { id: 1, icon: '📵', text: 'No screens 30 min before bed', done: false },
  { id: 2, icon: '🌡️', text: 'Room below 20 °C', done: true },
  { id: 3, icon: '📖', text: 'Read a physical book', done: false },
  { id: 4, icon: '🧘', text: 'Evening meditation', done: false },
  { id: 5, icon: '🫖', text: 'Herbal tea, no caffeine', done: true },
  { id: 6, icon: '✍️', text: 'Gratitude journaling', done: false },
]);

const completedHabits = computed(() => habits.value.filter(h => h.done).length);
const habitPercent = computed(() => Math.round((completedHabits.value / habits.value.length) * 100));

const recoveryScore = computed(() => {
  const habPts = habitPercent.value * 0.4;
  const hrPts = Math.min((hoursSlept.value / 8) * 60, 60);
  return Math.round(habPts + hrPts);
});

const scoreColor = computed(() => {
  if (recoveryScore.value >= 80) return '#00e5cc';
  if (recoveryScore.value >= 55) return '#fbbf24';
  return '#f87171';
});

const scoreLabel = computed(() => {
  if (recoveryScore.value >= 80) return 'Optimal';
  if (recoveryScore.value >= 55) return 'Good';
  return 'Low';
});

const scoreBreakdown = computed(() => [
  { label: 'Sleep', val: Math.round(Math.min((hoursSlept.value / 8) * 60, 60)), color: '#00e5cc' },
  { label: 'Habits', val: Math.round(habitPercent.value * 0.4), color: '#818cf8' },
]);

const sleepClass = computed(() => hoursSlept.value >= 7 ? 'good' : 'warn');
const sleepIcon = computed(() => hoursSlept.value >= 7 ? '✅' : '⚠️');
const sleepStatusMsg = computed(() =>
  hoursSlept.value >= 7 ? `${hoursSlept.value}h — Great recovery window!` : `${hoursSlept.value}h — Below recommended 7–9h`
);

const sleepTips = ref([
  'Stick to the same bedtime daily',
  'Avoid blue light 1h before sleep',
  'Keep the room dark and cool',
]);

const weekData = ref([
  { d: 'Mon', h: 85, color: '#00e5cc' },
  { d: 'Tue', h: 60, color: '#818cf8' },
  { d: 'Wed', h: 45, color: '#f87171' },
  { d: 'Thu', h: 90, color: '#00e5cc' },
  { d: 'Fri', h: 70, color: '#818cf8' },
  { d: 'Sat', h: 50, color: '#f87171' },
  { d: 'Sun', h: 80, color: '#00e5cc' },
]);
</script>

<style scoped>
.wellness-page { max-width: 1100px; margin: 0 auto; padding: 48px 24px 60px; }

/* Hero */
.page-hero { margin-bottom: 40px; }
.hero-badge {
  display: inline-block;
  background: rgba(34,211,165,0.1);
  border: 1px solid rgba(34,211,165,0.2);
  color: var(--green);
  font-size: 12px;
  font-weight: 600;
  padding: 5px 14px;
  border-radius: 20px;
  margin-bottom: 14px;
  letter-spacing: 0.5px;
}
.page-hero h1 {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: clamp(30px, 4vw, 48px);
  font-weight: 800;
  letter-spacing: -1px;
  color: var(--text);
  margin-bottom: 8px;
}
.g-text {
  background: linear-gradient(135deg, var(--teal), var(--green));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.page-hero p { color: var(--text-2); font-size: 16px; }

/* Grid */
.wellness-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 28px;
  transition: border-color 0.25s;
}
.card:hover { border-color: var(--border-2); }

.card-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--text-3);
  margin-bottom: 20px;
}

/* Score ring */
.ring-wrap {
  position: relative;
  width: 150px;
  height: 150px;
  margin: 0 auto 22px;
}
.ring-svg { transform: rotate(-90deg); width: 100%; height: 100%; }
.ring-bg { fill: none; stroke: var(--surface-2); stroke-width: 10; }
.ring-progress {
  fill: none;
  stroke-width: 10;
  stroke-linecap: round;
  stroke-dasharray: 314;
  transition: stroke-dashoffset 1s ease, stroke 0.5s ease;
}
.ring-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.ring-num { font-size: 36px; font-weight: 800; color: var(--text); line-height: 1; }
.ring-label { font-size: 12px; color: var(--text-3); margin-top: 2px; }

.score-pills { display: flex; gap: 12px; justify-content: center; }
.score-pill {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 10px 16px;
  font-size: 12px;
  color: var(--text-2);
}
.pill-val { font-size: 22px; font-weight: 700; }

/* Sleep slider */
.sleep-display { text-align: center; margin-bottom: 16px; }
.sleep-hours { font-size: 52px; font-weight: 800; color: var(--text); }
.sleep-unit { font-size: 22px; color: var(--text-2); margin-left: 4px; }

.sleep-slider {
  -webkit-appearance: none;
  width: 100%;
  height: 6px;
  border-radius: 10px;
  background: var(--surface-2);
  outline: none;
  cursor: pointer;
  margin-bottom: 6px;
}
.sleep-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px; height: 20px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--teal), #0ea5e9);
  cursor: pointer;
  box-shadow: 0 0 12px rgba(0,229,204,0.4);
}

.sleep-range-labels {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: var(--text-3);
  margin-bottom: 16px;
}

.sleep-status {
  padding: 10px 14px;
  border-radius: 11px;
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}
.sleep-status.good { background: rgba(0,229,204,0.08); color: var(--teal); }
.sleep-status.warn { background: rgba(251,191,36,0.08); color: var(--warning); }

.sleep-tips { display: flex; flex-direction: column; gap: 8px; }
.sleep-tip {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-2);
}
.tip-dot {
  width: 5px; height: 5px;
  background: var(--teal);
  border-radius: 50%;
  flex-shrink: 0;
}

/* Habits */
.habits-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; }

.habit-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 14px;
  background: rgba(255,255,255,0.02);
  border: 1px solid var(--border);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  user-select: none;
}
.habit-row:hover { background: rgba(255,255,255,0.05); border-color: var(--border-2); }
.habit-row.done { opacity: 0.7; }
.habit-row.done .habit-text { text-decoration: line-through; color: var(--text-3); }

.habit-check {
  width: 22px; height: 22px;
  border-radius: 7px;
  border: 1.5px solid var(--border-2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s;
  color: #080c14;
}
.habit-check.checked { background: var(--teal); border-color: var(--teal); }

.habit-icon { font-size: 17px; }
.habit-text { font-size: 14px; color: var(--text); }

.habits-progress {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
  color: var(--text-2);
}
.habits-bar-bg {
  flex: 1;
  height: 6px;
  background: var(--surface-2);
  border-radius: 10px;
  overflow: hidden;
}
.habits-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--teal), var(--purple));
  border-radius: 10px;
  transition: width 0.5s ease;
}

/* Trend */
.trend-bars {
  display: flex;
  gap: 10px;
  align-items: flex-end;
  height: 100px;
  margin-bottom: 16px;
}
.trend-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  height: 100%;
}
.trend-bar-wrap { flex: 1; display: flex; align-items: flex-end; width: 100%; }
.trend-bar {
  width: 100%;
  border-radius: 6px 6px 0 0;
  transition: height 0.5s ease;
  min-height: 4px;
  opacity: 0.85;
}
.trend-day { font-size: 11px; color: var(--text-3); }
.trend-legend { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-2); }
.legend-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
.ml { margin-left: 10px; }

@media (max-width: 768px) {
  .wellness-grid { grid-template-columns: 1fr; }
}
</style>