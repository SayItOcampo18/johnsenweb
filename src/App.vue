<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="brand">MindCare</div>

      <nav class="navbar">
        <RouterLink to="/home">Home</RouterLink>
        <RouterLink to="/AiSupport">AI Support</RouterLink>
        <RouterLink to="/Wellness">Wellness</RouterLink>
        <RouterLink to="/Breathing">Breathing</RouterLink>
      </nav>
    </header>

    <main class="page-content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  background: linear-gradient(135deg, #eef7f5, #f8fbff);
  color: #1f2937;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 40px;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #e5e7eb;
}

.brand {
  font-size: 22px;
  font-weight: 700;
  color: #2c7a6f;
  letter-spacing: 0.5px;
}

.navbar {
  display: flex;
  gap: 24px;
}

.navbar a {
  text-decoration: none;
  color: #4b5563;
  font-weight: 600;
  padding: 8px 0;
  transition: 0.2s ease;
}

.navbar a:hover {
  color: #2c7a6f;
}

.navbar a.router-link-active {
  color: #2c7a6f;
  border-bottom: 2px solid #2c7a6f;
}

.page-content {
  padding: 40px 20px;
}
</style>