import { describe, expect, it } from "vitest";
import { invokeLLM } from "./_core/llm";

describe("OpenAI API Key Validation", () => {
  it("should successfully connect to OpenAI API with provided key", async () => {
    // Make a simple API call to validate the key
    const response = await invokeLLM({
      messages: [
        { role: "system", content: "You are a test assistant." },
        { role: "user", content: "Say 'test successful' if you can read this." },
      ],
    });

    expect(response.choices).toBeDefined();
    expect(response.choices.length).toBeGreaterThan(0);
    expect(response.choices[0]?.message.content).toBeDefined();
  }, 30000); // 30 second timeout for API call
});
