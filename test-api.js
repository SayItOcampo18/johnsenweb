import fetch from "node-fetch";

async function runTests() {
  console.log("----------------------------");
  console.log("🚀 Running API Automation Tests...");
  console.log("----------------------------");

  // Part 1 & 5: GET moods Validation
  const res1 = await fetch("http://localhost:3000/moods");
  console.log("GET /moods:", res1.status);
  
  if (res1.status !== 200) {
    console.error("❌ GET FAILED");
  } else {
    console.log("✅ GET PASSED");
  }

  // Part 1 & 5: POST mood Validation
  const res2 = await fetch("http://localhost:3000/mood", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mood: "automated-test" })
  });
  
  console.log("POST /mood:", res2.status);
  
  if (res2.status !== 201) {
    console.error("❌ POST FAILED");
  } else {
    console.log("✅ POST PASSED");
    const data = await res2.json();
    console.log("Response:", data);
  }

  console.log("----------------------------");
  console.log("🏁 API Tests Completed.");
  console.log("----------------------------");
}

runTests();
