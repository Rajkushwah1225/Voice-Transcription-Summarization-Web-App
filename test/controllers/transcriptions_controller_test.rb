require "test_helper"

class TranscriptionsControllerTest < ActionDispatch::IntegrationTest
  test "should summarize transcription" do
    t = Transcription.create!(content: "This is a test content.")

    get "/summary/#{t.id}"

    assert_response :success
  end
end
