<template>
  <div class="home-container">
    <header class="hero">
      <h1>Welcome to My Vue App</h1>
      <p>Building beautiful interfaces with speed and ease.</p>
      <button @click="scrollToFeatures" class="btn-primary">Get Started</button>
    </header>

    <section id="features" class="features">
      <div v-for="feature in features" :key="feature.id" class="feature-card">
        <div class="icon">{{ feature.icon }}</div>
        <h3>{{ feature.title }}</h3>
        <p>{{ feature.description }}</p>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref } from 'vue';

// Reactive data for our features list
const features = ref([
  { id: 1, icon: '🚀', title: 'Fast', description: 'Optimized for performance and small bundle sizes.' },
  { id: 2, icon: '🛠️', title: 'Flexible', description: 'Versatile component-based architecture.' },
  { id: 3, icon: '📦', title: 'Modern', description: 'Built with the latest Vue 3 Composition API.' }
]);

const scrollToFeatures = () => {
  document.getElementById('features').scrollIntoView({ behavior: 'smooth' });
};
</script>

<style scoped>
.home-container {
  font-family: 'Inter', sans-serif;
  color: #2c3e50;
  line-height: 1.6;
}

.hero {
  text-align: center;
  padding: 100px 20px;
  background: linear-gradient(135deg, #42b883 0%, #35495e 100%);
  color: white;
}

.hero h1 {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.btn-primary {
  background-color: #ffffff;
  color: #42b883;
  border: none;
  padding: 12px 24px;
  font-weight: bold;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.2s;
}

.btn-primary:hover {
  transform: scale(1.05);
}

.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  padding: 60px 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.feature-card {
  padding: 30px;
  border: 1px solid #eee;
  border-radius: 12px;
  text-align: center;
  transition: box-shadow 0.3s;
}

.feature-card:hover {
  box-shadow: 0 10px 20px rgba(0,0,0,0.1);
}

.icon {
  font-size: 2.5rem;
  margin-bottom: 15px;
}
</style>