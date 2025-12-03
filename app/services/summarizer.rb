require "openai"

class Summarizer
  def self.generate(text)
    client = OpenAI::Client.new(access_token: ENV["OPENAI_API_KEY"])

    response = client.chat(
      parameters: {
        model: "gpt-4o-mini",
        messages: [
          { role: "user", content: "Summarize the following:\n\n#{text}" }
        ]
      }
    )

    response.dig("choices", 0, "message", "content") || "No summary generated"
  end
end
