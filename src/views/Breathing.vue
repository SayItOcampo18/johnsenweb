<template>
  <div class="breathing-app" :style="{ backgroundColor: bgColor }">
    <div class="interface">
      <nav class="settings">
        <button 
          v-for="(config, key) in techniques" 
          :key="key"
          @click="selectTechnique(key)"
          :class="{ active: currentMode === key }"
        >
          {{ config.name }}
        </button>
      </nav>

      <div class="display">
        <span class="timer-display">{{ timerSeconds }}s</span>
        <h1 class="instruction">{{ currentPhase.text }}</h1>
      </div>

      <div class="visualizer-wrap">
        <div :class="['main-circle', currentPhase.type]" :style="animationStyle"></div>
        <div class="ripple"></div>
      </div>

      <div class="actions">
        <button @click="toggle" class="main-btn">
          {{ isActive ? 'Pause' : 'Begin' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted, watch } from 'vue';

const techniques = {
  box: {
    name: 'Box (Focus)',
    phases: [
      { text: 'Inhale', type: 'expand', duration: 4 },
      { text: 'Hold', type: 'hold-big', duration: 4 },
      { text: 'Exhale', type: 'shrink', duration: 4 },
      { text: 'Hold', type: 'hold-small', duration: 4 }
    ]
  },
  relax: {
    name: '4-7-8 (Sleep)',
    phases: [
      { text: 'Inhale', type: 'expand', duration: 4 },
      { text: 'Hold', type: 'hold-big', duration: 7 },
      { text: 'Exhale', type: 'shrink', duration: 8 }
    ]
  }
};

const currentMode = ref('box');
const isActive = ref(false);
const phaseIndex = ref(0);
const timerSeconds = ref(0);
let interval = null;

const currentPhase = computed(() => techniques[currentMode.value].phases[phaseIndex.value]);

const animationStyle = computed(() => ({
  transition: `transform ${currentPhase.value.duration}s linear, background 2s ease`
}));

// Colors change based on phase
const bgColor = computed(() => {
  if (!isActive.value) return '#1a1a2e';
  return currentPhase.value.type === 'expand' ? '#162447' : '#1b1b2f';
});

const selectTechnique = (key) => {
  stop();
  currentMode.value = key;
};

const toggle = () => (isActive.value ? stop() : start());

const start = () => {
  isActive.value = true;
  runPhase();
};

const stop = () => {
  isActive.value = false;
  phaseIndex.value = 0;
  timerSeconds.value = 0;
  clearInterval(interval);
};

const runPhase = () => {
  if (!isActive.value) return;
  
  const duration = currentPhase.value.duration;
  timerSeconds.value = duration;

  interval = setInterval(() => {
    timerSeconds.value--;
    if (timerSeconds.value <= 0) {
      clearInterval(interval);
      phaseIndex.value = (phaseIndex.value + 1) % techniques[currentMode.value].phases.length;
      runPhase();
    }
  }, 1000);
};

onUnmounted(stop);
</script>

<style scoped>
.breathing-app {
  height: 100vh;
  transition: background-color 2s ease;
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  overflow: hidden;
}

.settings {
  display: flex;
  gap: 10px;
  margin-bottom: 40px;
}

.settings button {
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.2);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  cursor: pointer;
}

.settings button.active {
  background: #4db8ff;
  border-color: #4db8ff;
}

.visualizer-wrap {
  position: relative;
  width: 300px;
  height: 300px;
  margin: 40px auto;
}

.main-circle {
  width: 100%;
  height: 100%;
  background: radial-gradient(circle, #4db8ff, #0072ff);
  border-radius: 50%;
  transform: scale(0.4);
  filter: blur(2px);
}

/* Animation States */
.expand { transform: scale(1); }
.hold-big { transform: scale(1); }
.shrink { transform: scale(0.4); }
.hold-small { transform: scale(0.4); }

.instruction { font-size: 2rem; font-weight: 300; margin-top: 10px; }
.timer-display { font-family: monospace; opacity: 0.6; }

.main-btn {
  background: white;
  color: #1a1a2e;
  border: none;
  padding: 15px 50px;
  border-radius: 30px;
  font-weight: bold;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(0,0,0,0.3);
}
</style>