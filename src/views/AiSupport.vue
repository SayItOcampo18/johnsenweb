<template>
  <div class="support-page">
    <div class="support-card">
      <div class="header-section">
        <div class="icon-circle">💚</div>
        <h1>Mood Check-in</h1>
        <p>
          Take a moment to share how you feel today. Your AI support companion
          will respond with a gentle message.
        </p>
      </div>

      <form @submit.prevent="submitMood" class="mood-form">
        <div class="field">
          <label for="name">Your Name</label>
          <input
            id="name"
            v-model="name"
            type="text"
            placeholder="Enter your name"
            required
          />
        </div>

        <div class="field">
          <label for="mood">How are you feeling today?</label>
          <textarea
            id="mood"
            v-model="mood"
            rows="5"
            placeholder="You can say things like: I feel tired, stressed, calm, happy, overwhelmed..."
            required
          ></textarea>
        </div>

        <button type="submit" :disabled="loading">
          {{ loading ? "Getting support..." : "Submit Check-in" }}
        </button>
      </form>

      <div v-if="aiResponse" class="response-card">
        <h2>AI Response</h2>
        <p>{{ aiResponse }}</p>
      </div>

      <div v-if="errorMessage" class="error-card">
        <h2>Something went wrong</h2>
        <p>{{ errorMessage }}</p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "AiSupport",
  data() {
    return {
      name: "",
      mood: "",
      aiResponse: "",
      errorMessage: "",
      loading: false
    };
  },
  methods: {
    async submitMood() {
      this.loading = true;
      this.aiResponse = "";
      this.errorMessage = "";

      try {
        const prompt = `My name is ${this.name}. Today I feel ${this.mood}. Please respond in a warm, supportive, calm, and encouraging way. Give a short message and one simple self-care suggestion.`;

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ prompt })
        });

        const data = await response.json();

        if (!response.ok) {
          this.errorMessage = data.reply || "Something went wrong.";
          return;
        }

        this.aiResponse = data.reply || "No response from AI.";
      } catch (error) {
        console.error("Submit error:", error);
        this.errorMessage = "Failed to connect to the server.";
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style scoped>
.support-page {
  min-height: calc(100vh - 100px);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.support-card {
  width: 100%;
  max-width: 720px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #e5e7eb;
  border-radius: 28px;
  padding: 36px;
  box-shadow: 0 20px 50px rgba(44, 122, 111, 0.08);
}

.header-section {
  text-align: center;
  margin-bottom: 28px;
}

.icon-circle {
  width: 70px;
  height: 70px;
  margin: 0 auto 14px;
  border-radius: 50%;
  background: linear-gradient(135deg, #d8f3ea, #e8f7ff);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30px;
}

.header-section h1 {
  margin: 0 0 10px;
  font-size: 34px;
  color: #1f2937;
}

.header-section p {
  margin: 0 auto;
  max-width: 520px;
  color: #6b7280;
  font-size: 16px;
  line-height: 1.6;
}

.mood-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.field {
  display: flex;
  flex-direction: column;
}

label {
  margin-bottom: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #374151;
}

input,
textarea {
  width: 100%;
  padding: 14px 16px;
  font-size: 15px;
  color: #1f2937;
  background: #f9fafb;
  border: 1px solid #d1d5db;
  border-radius: 16px;
  box-sizing: border-box;
  outline: none;
  transition: 0.2s ease;
}

input:focus,
textarea:focus {
  border-color: #2c7a6f;
  background: #ffffff;
  box-shadow: 0 0 0 4px rgba(44, 122, 111, 0.12);
}

textarea {
  resize: vertical;
  min-height: 130px;
}

button {
  margin-top: 8px;
  padding: 15px 18px;
  border: none;
  border-radius: 16px;
  background: linear-gradient(135deg, #2c7a6f, #3c9a8c);
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s ease;
  box-shadow: 0 10px 20px rgba(44, 122, 111, 0.18);
}

button:hover {
  transform: translateY(-1px);
}

button:disabled {
  background: #9ca3af;
  box-shadow: none;
  cursor: not-allowed;
}

.response-card {
  margin-top: 24px;
  padding: 22px;
  background: linear-gradient(135deg, #eefbf5, #f3fffb);
  border-left: 5px solid #22c55e;
  border-radius: 18px;
}

.response-card h2 {
  margin: 0 0 10px;
  color: #166534;
  font-size: 20px;
}

.response-card p {
  margin: 0;
  color: #374151;
  line-height: 1.8;
}

.error-card {
  margin-top: 24px;
  padding: 22px;
  background: #fff4f4;
  border-left: 5px solid #ef4444;
  border-radius: 18px;
}

.error-card h2 {
  margin: 0 0 10px;
  color: #b91c1c;
  font-size: 20px;
}

.error-card p {
  margin: 0;
  color: #7f1d1d;
  line-height: 1.7;
}

@media (max-width: 768px) {
  .support-card {
    padding: 24px;
    border-radius: 22px;
  }

  .header-section h1 {
    font-size: 28px;
  }
}
</style>