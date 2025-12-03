require 'rails_helper'


RSpec.describe "Transcriptions", type: :request do
describe "POST /transcriptions" do
it "creates a transcription and returns summary" do
allow(Summarizer).to receive(:generate).and_return("Short summary bullets")


post transcriptions_path, params: { content: "Hello this is a test transcription" }, as: :json


expect(response).to have_http_status(:created)
json = JSON.parse(response.body)
expect(json['content']).to include("test transcription")